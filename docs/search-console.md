# Google Search Console

The site is served from a folder of `dayctl.github.io`, so it needs a URL-prefix property. A domain property is not possible, because the DNS of `github.io` belongs to GitHub.

## Add the property

1. Open [Search Console](https://search.google.com/search-console) and choose **Add property**, then **URL prefix**.
2. Enter `https://dayctl.github.io/web/`, with the slash at the end.
3. Choose **HTML file** as the verification method. The file `google7ccad30e7ceb6f39.html` is already in `public/` and published at `https://dayctl.github.io/web/google7ccad30e7ceb6f39.html`. If Google offers a file with another name, the property is being added from another account: add that file to `public/` too and publish it first.
4. Choose **Verify**. Keep the file afterwards, because Google checks it again.

## Submit the sitemap

1. Open **Sitemaps** in the property.
2. Enter `sitemap.xml` and submit it. The full address is `https://dayctl.github.io/web/sitemap.xml`.

This step matters here. Crawlers read `robots.txt` only from the root of a host, so `https://dayctl.github.io/web/robots.txt` does not announce the sitemap. It takes effect when the site is served from the root of a domain.

## Check the pages

1. Inspect `https://dayctl.github.io/web/` with **URL inspection** and choose **Request indexing**. Repeat it for `/calendar/`, `/tasks/`, `/keyboard/` and `/download/`.
2. Confirm that the canonical address Google selected is the inspected one.
3. Check the homepage with the [Rich Results Test](https://search.google.com/test/rich-results). Google shows a software result only for pages with ratings. dayctl has none, so a notice about missing `aggregateRating` or `review` is expected. Do not add invented ones.

## After a move to another domain

1. Add the new domain as its own property and submit its sitemap.
2. Keep `https://dayctl.github.io/web/` online with redirects or canonical addresses that point to the new site. The app and the Google sign-in configuration link to it.
3. Update the addresses listed in `docs/google-calendar.md` of the app repository.
