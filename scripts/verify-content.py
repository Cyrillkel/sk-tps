"""Check the migrated photo inventory and, optionally, the static export.

Run from any directory: python3 scripts/verify-content.py [--build]
Only Python's standard library is required.
"""

import argparse
from collections import Counter
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urlparse
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://sk-tps.ru"


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.h1_count = 0
        self.h1_text = ""
        self.in_h1 = False
        self.images = []
        self.image_alts = {}
        self.links = []
        self.canonicals = []
        self.descriptions = []
        self.ids = []
        self.section_ids = []
        self.image_sources = []
        self.aria_references = []
        self.title = ""
        self.in_title = False
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
            if tag == "section":
                self.section_ids.append(attrs["id"])
        for attribute in ("aria-labelledby", "aria-describedby", "aria-controls"):
            self.aria_references.extend(attrs.get(attribute, "").split())
        if tag == "h1":
            self.h1_count += 1
            self.in_h1 = True
        elif tag == "img":
            self.images.append(attrs.get("src", ""))
            self.image_alts[attrs.get("src", "")] = attrs.get("alt", "")
            if attrs.get("srcset"):
                self.image_sources.extend(item.strip().split()[0] for item in attrs["srcset"].split(","))
        elif tag == "source" and attrs.get("srcset"):
            self.image_sources.extend(item.strip().split()[0] for item in attrs["srcset"].split(","))
        elif tag == "a":
            self.links.append(attrs.get("href", ""))
        elif tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        elif tag == "meta" and attrs.get("name") == "description":
            self.descriptions.append(attrs.get("content", ""))
        elif tag == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == "h1":
            self.in_h1 = False
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_h1:
            self.h1_text += data
        if self.in_title:
            self.title += data


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify_inventory():
    audit = json.loads((ROOT / "docs/project-photo-manifest.json").read_text())
    projects = json.loads((ROOT / "frontend/src/entities/project/model/projects.json").read_text())
    services_source = (ROOT / "frontend/src/entities/service/model/services.ts").read_text()
    service_slugs = re.findall(r'slug: "([^"]+)"', services_source)
    require(audit["status"] == "complete" and not audit["failures"], "Incomplete source inventory")
    require(len(projects) == audit["counts"]["projects"] == 23, "Missing source projects")
    require(len({project["slug"] for project in projects}) == len(projects), "Duplicate project paths")
    require(len({project["title"] for project in projects}) == len(projects), "Duplicate project titles")

    source_by_url = {project["sourceUrl"]: project for project in audit["projects"]}
    all_originals = set()
    files = set()
    for project in projects:
        source = source_by_url[project["sourceUrl"]]
        require(source["complete"] and not source["missingGalleryOriginalUrls"], f"Incomplete source: {project['slug']}")
        source_photos = {photo["originalUrl"]: photo for photo in source["photos"]}
        require({photo["originalUrl"] for photo in project["photos"]} == set(source_photos), f"Omitted photos: {project['slug']}")
        require(set(source["galleryOriginalUrls"]) <= set(source_photos), f"Missing gallery: {project['slug']}")
        require(source["coverOriginalUrl"] in source_photos or not source["coverOriginalUrl"], f"Missing cover: {project['slug']}")
        require(project["coverSrc"] in {photo["src"] for photo in project["photos"]}, f"Invalid cover: {project['slug']}")
        require(set(project["serviceSlugs"]) <= set(service_slugs), f"Unknown service: {project['slug']}")
        old_path = urlparse(project["sourceUrl"]).path.strip("/")
        if not old_path.endswith(".html"):
            require(project["slug"] == old_path, f"Legacy project path changed: {old_path}")

        for photo in project["photos"]:
            original = source_photos[photo["originalUrl"]]
            all_originals.add(photo["originalUrl"])
            for field, hash_field in (("src", "fullSha256"), ("preview", "previewSha256")):
                relative = photo[field]
                require(relative == original[field], f"Changed photo reference: {relative}")
                path = ROOT / "frontend/public" / relative.lstrip("/")
                data = path.read_bytes()
                require(data[:4] == b"RIFF" and data[8:12] == b"WEBP", f"Invalid WebP file: {path}")
                require(hashlib.sha256(data).hexdigest() == original[hash_field], f"Photo checksum mismatch: {path}")
                files.add(relative)
            for dimension in ("width", "height", "previewWidth", "previewHeight"):
                require(photo[dimension] == original[dimension] > 0, f"Incorrect image size: {photo['src']}")

    require(len(all_originals) == audit["counts"]["sourceOriginalUrls"] == 205, "Missing source image URLs")
    require(len(files) == audit["counts"]["webpFiles"] == 410, "Missing WebP variants")
    actual_files = {"/" + str(path.relative_to(ROOT / "frontend/public")) for path in (ROOT / "frontend/public/images/projects").glob("*.webp")}
    require(files == actual_files, "Unexpected or missing WebP files")
    print(f"PASS: {len(projects)} projects, {len(all_originals)} source photographs, {len(files)} verified WebP files")
    return projects, service_slugs


def verify_portfolio(service_slugs):
    """Client-supplied works: portfolio-sources/<slug>/ → WebP files listed in portfolio-photos.json."""
    manifest = json.loads((ROOT / "frontend/src/entities/project/model/portfolio-photos.json").read_text())
    entries = (ROOT / "frontend/src/entities/project/model/portfolio.ts").read_text()
    sources = {path.name for path in (ROOT / "frontend/portfolio-sources").iterdir() if path.is_dir()}
    require(set(manifest) == sources, "Run node scripts/prepare-portfolio-images.mjs: portfolio photos are out of date")
    require(set(re.findall(r'slug: "([^"]+)"', entries)) == set(manifest), "Every portfolio folder needs one entry in portfolio.ts")
    for slug in re.findall(r'serviceSlugs: \[([^\]]*)\]', entries):
        require(set(re.findall(r'"([^"]+)"', slug)) <= set(service_slugs), "Unknown service in portfolio.ts")
    files = set()
    for slug, photos in manifest.items():
        require(photos, f"Portfolio without photos: {slug}")
        require(len({photo["file"] for photo in photos}) == len(photos), f"Duplicate portfolio photo: {slug}")
        for photo in photos:
            for field in ("src", "preview"):
                data = (ROOT / "frontend/public" / photo[field].lstrip("/")).read_bytes()
                require(data[:4] == b"RIFF" and data[8:12] == b"WEBP", f"Invalid WebP file: {photo[field]}")
                files.add(photo[field])
    actual = {"/" + str(path.relative_to(ROOT / "frontend/public")) for path in (ROOT / "frontend/public/images/portfolio").rglob("*") if path.is_file()}
    require(files == actual, "Unexpected or missing portfolio WebP files")
    print(f"PASS: {len(manifest)} client portfolio works, {len(files)} WebP files")
    return [{"slug": slug, "photos": photos} for slug, photos in manifest.items()]


def verify_build(projects, service_slugs):
    output = ROOT / "frontend/out"
    geography_source = (ROOT / "frontend/src/entities/geography/model/geography.ts").read_text()
    listed_cities = re.findall(r'\{ slug: "([^"]+)", name: "[^"]+", inCity:', geography_source)
    city_records = []
    for source in sorted((ROOT / "frontend/src/entities/geography/model").glob("city-content-*.ts")):
        city_records.extend(re.findall(r'citySlug: "([^"]+)",\s*status: "(published|draft|redirected)"', source.read_text()))
    require(len(city_records) == len(listed_cities) == 28, "Missing city content")
    require(len({slug for slug, _ in city_records}) == len(city_records), "Duplicate city content")
    require({slug for slug, _ in city_records} == set(listed_cities), "City content differs from work geography")
    city_slugs = [slug for slug, status in city_records if status == "published"]
    require(set(city_slugs) == {"obninsk", "kaluga", "maloyaroslavets", "borovsk", "balabanovo", "zhukov"}, "Only the six retained cities may be published")
    city_paths = [f"/uslugi-{slug}/" for slug in city_slugs]
    redirected_city_paths = {f"/uslugi-{slug}/" for slug, status in city_records if status == "redirected"}
    require(redirected_city_paths == {f"/uslugi-{slug}/" for slug in listed_cities} - set(city_paths), "Every retired city must have redirected status")
    nginx = (ROOT / "deploy/nginx.conf").read_text()
    redirect = re.search(r'if \(\$uri ~ (\S+)\)\s*\{\s*return 301 (\S+);\s*\}', nginx)
    require(redirect is not None, "Missing permanent city redirects in Nginx")
    require(redirect[2] == SITE_URL + "/uslugi-kaluga/$is_args$args", "Incorrect city redirect destination or lost query string")
    require(nginx.index(redirect[0]) < nginx.index("if ($sk_tps_redirect)"), "City redirects must precede HTTP/www normalization")
    redirect_pattern = re.compile(redirect[1])
    for path in redirected_city_paths:
        for variant in (path.rstrip("/"), path, path + "index.html"):
            require(redirect_pattern.fullmatch(variant) is not None, f"Missing permanent redirect: {variant}")
    for path in city_paths + ["/uslugi-unknown/", "/uslugi-tula-extra/", "/uslugi-tula/other/"]:
        require(redirect_pattern.search(path) is None, f"City redirect captures a retained or unknown path: {path}")
    paths = ["/", "/seti/", "/proekty/", "/contacts/", "/soglasie/", "/rekvizity/"]
    paths += [f"/{slug}/" for slug in service_slugs]
    paths += [f"/{project['slug']}/" for project in projects]
    paths += city_paths
    pages = {}
    titles = []
    for path in paths:
        html = output / path.lstrip("/") / "index.html"
        page = Page(html.read_text())
        require(page.h1_count == 1, f"Expected one h1: {path}")
        duplicate_ids = [identifier for identifier, count in Counter(page.ids).items() if count > 1]
        require(not duplicate_ids, f"Duplicate HTML IDs on {path}: {duplicate_ids}")
        require(set(page.aria_references) <= set(page.ids), f"Broken ARIA references: {path}")
        require(page.canonicals == [SITE_URL + path], f"Incorrect canonical: {path}")
        require(len(page.descriptions) == 1 and bool(page.descriptions[0].strip()), f"Missing description: {path}")
        require(not any(urlparse(link).path == "/goroda" or urlparse(link).path.startswith("/goroda/") for link in page.links), f"Old city URL linked from content: {path}")
        linked_city_paths = {urlparse(link).path for link in page.links if urlparse(link).netloc in {"", "sk-tps.ru", "www.sk-tps.ru"} and urlparse(link).path.startswith("/uslugi-")}
        require(linked_city_paths <= set(city_paths), f"Unpublished city URL linked from content: {path}")
        for image in page.images + page.image_sources:
            require(image.startswith("/"), f"Remote runtime image: {image}")
            require((output / urlparse(image).path.lstrip("/")).is_file(), f"Missing exported image: {image}")
        pages[path] = page
        titles.append(page.title)
    require(all(title.strip() for title in titles), "Missing page title")
    require(not [title for title, count in Counter(titles).items() if count > 1], "Duplicate page titles")

    require("about" in pages["/"].section_ids, "Missing homepage company section")
    for path in ("/", "/seti/"):
        require("services" in pages[path].section_ids, f"Missing services section: {path}")
        require("industrial-services" in pages[path].section_ids, f"Missing industrial services section: {path}")
    shared_sections = [section for section in pages["/"].section_ids if section not in {"projects", "about", "services", "industrial-services"}]
    detail_paths = [f"/{slug}/" for slug in service_slugs] + [f"/{project['slug']}/" for project in projects]
    for path in detail_paths:
        page = pages[path]
        require("about" not in page.ids, f"Company section must not appear on detail pages: {path}")
        require("services" not in page.ids, f"Full services section must not appear on detail pages: {path}")
        require([section for section in page.section_ids if section in shared_sections] == shared_sections, f"Homepage sections missing, duplicated or out of order: {path}")
        for link in page.links:
            if link.startswith("#"):
                require(link[1:] in page.ids, f"Broken page anchor {link}: {path}")
    print(f"PASS: {len(detail_paths)} detail pages include shared sections once and in order, without company or full services sections, with valid local anchors")

    case_descriptions = []
    case_photo_count = 0
    for project in projects:
        page = pages[f"/{project['slug']}/"]
        require({photo["preview"] for photo in project["photos"]} <= set(page.images), f"Gallery photos omitted from HTML: {project['slug']}")
        if project.get("title"):
            require(page.h1_text == project["title"], f"Original project H1 changed: {project['slug']}")
        source = (output / project["slug"] / "index.html").read_text()
        require(all(section in page.section_ids for section in ("project-task", "project-works", "project-photos")), f"Missing case content: {project['slug']}")
        require(page.section_ids.index("project-task") < page.section_ids.index("project-works") < page.section_ids.index("project-photos"), f"Case content must precede its gallery: {project['slug']}")
        task = re.search(r'<section[^>]+id="project-task".*?</section>', source, re.DOTALL)
        works = re.search(r'<section[^>]+id="project-works".*?</section>', source, re.DOTALL)
        gallery = re.search(r'<section[^>]+id="project-photos".*?</section>', source, re.DOTALL)
        require(task is not None and len(re.findall(r'<p\b', task[0])) >= 2, f"Missing object-specific task paragraphs: {project['slug']}")
        require(works is not None and re.search(r'<li\b', works[0]), f"Missing completed works: {project['slug']}")
        require(gallery is not None, f"Missing project gallery: {project['slug']}")
        gallery_alts = Page(gallery[0]).image_alts
        for photo in project["photos"]:
            alt = gallery_alts.get(photo["preview"], "").strip()
            require(alt and not re.search(r'фото\s*\d|фотографи[яи]\s*\d', alt, re.IGNORECASE), f"Missing descriptive photo alt: {photo['preview']}")
            case_photo_count += 1
        require("Фотографии выполненных работ компании" not in page.descriptions[0], f"Generic project description: {project['slug']}")
        require(not re.search(r'\[(?:объ[её]м|срок|метраж|город|материал|параметр)', page.descriptions[0], re.IGNORECASE), f"Unfilled case metadata: {project['slug']}")
        case_descriptions.extend(page.descriptions)
    require(len(set(case_descriptions)) == len(projects), "Duplicate project descriptions")
    print(f"PASS: {len(projects)} cases with unique metadata, task and works before galleries, {case_photo_count} descriptive photo alts")
    require(all(f"/{project['slug']}/" in pages["/proekty/"].links or f"/{project['slug']}" in pages["/proekty/"].links for project in projects), "Project missing from portfolio")

    home_source = (output / "index.html").read_text()
    geography = re.search(r'<section[^>]+id="geography".*?</section>', home_source, re.DOTALL)
    require(geography is not None, "Missing homepage geography")
    require(geography[0].count('class="geography-region"') == 3, "Missing work regions")
    require(len(re.findall(r'<li\b', geography[0])) == 28, "Missing city names")
    require(set(re.findall(r'href="(/uslugi-[^\"]+/)"', geography[0])) == set(city_paths), "Geography must link to every published city")
    city_descriptions = []
    city_sections = [section for section in pages["/"].section_ids if section not in {"projects", "industrial-services"}]
    for path in city_paths:
        page = pages[path]
        require([section for section in page.section_ids if section in city_sections] == city_sections, f"Missing or repeated company sections on city page: {path}")
        require("city-conditions" in page.ids and "city-questions" in page.ids, f"Missing city-specific content: {path}")
        require('"@type":"City"' in (output / path.lstrip("/") / "index.html").read_text(), f"Missing service area markup: {path}")
        for link in page.links:
            if link.startswith("#"):
                require(link[1:] in page.ids, f"Broken city page anchor {link}: {path}")
        city_descriptions.extend(page.descriptions)
    require(len(set(city_descriptions)) == len(city_descriptions), "Duplicate city descriptions")
    require(len({pages[path].h1_text for path in city_paths}) == len(city_paths), "Duplicate city H1 headings")
    actual_city_paths = {f"/{path.name}/" for path in output.glob("uslugi-*") if path.is_dir()}
    require(actual_city_paths == set(city_paths), "Unexpected city routes were exported")
    print(f"PASS: {len(city_paths)} city pages with unique metadata, complete sections, local anchors and links from geography")
    print(f"PASS: {len(redirected_city_paths)} retired city pages covered by 301 redirects and absent from exported pages and links")

    require(not any((output / "goroda").rglob("*.html")), "Removed /goroda/ pages were exported")
    require(not (output / "prochistka-kanalizacii").exists(), "Removed standalone sewer maintenance route was exported")

    sitemap = ET.parse(output / "sitemap.xml")
    urls = [element.text for element in sitemap.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    sitemap_urls = {SITE_URL + path for path in paths if path != "/soglasie/"}
    require(set(urls) == sitemap_urls and len(urls) == len(sitemap_urls), "Sitemap differs from indexable sitemap pages")
    require("/rekvizity/" in pages["/contacts/"].links, "Company requisites are not linked from contacts")
    robots = (output / "robots.txt").read_text()
    require("Disallow: /wp-login.php" in robots.splitlines(), "WordPress login is not disallowed in robots.txt")
    require(f"Sitemap: {SITE_URL}/sitemap.xml" in robots.splitlines(), "Missing sitemap reference in robots.txt")
    print(f"PASS: {len(paths)} static pages, unique titles, self canonicals, complete galleries and sitemap")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build", action="store_true", help="also check frontend/out after pnpm build:static")
    args = parser.parse_args()
    data, slugs = verify_inventory()
    portfolio = verify_portfolio(slugs)
    if args.build:
        verify_build(portfolio + data, slugs)
