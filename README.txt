THE UNIVERSE - Objects, Stars & Magnitude  (web edition)
=========================================================
A static website - no build step, no server code.

RUN IT
  * Quick look : double-click index.html  (works offline from the folder)
  * Local server: python3 -m http.server 8080   -> http://localhost:8080
  * Publish    : upload the whole folder to any static host
                 (GitHub Pages, Netlify, Cloudflare Pages, your own web hosting...)

COSMIC VIDEO
  The page plays video/360.mp4 if you put the file there, otherwise it streams the
  app's video from www.thaisunnah.net/munlin/spaces/360.mp4 (https first, then http).
  If your site uses https and the video host only offers http, browsers may block it -
  download 360.mp4 and save it as  video/360.mp4  to host it yourself.

FOLDER
  index.html          page shell
  css/style.css       design
  js/data.js          all 349 items (names, sizes, picture names) - edit to add objects
  js/app.js           application (explorer, journey, compare, converter, video, quiz)
  img/full, img/thumb optimised WebP comparison pictures
  img/icons           the app's category icons
  video/              optional local copy of 360.mp4

ADD AN OBJECT
  Put a picture in img/full/<name>.webp and img/thumb/<name>.webp, then add an entry to the
  right collection in js/data.js:  {k:"id",no:"265",n:"Name",s:"12 Metres",m:12,i:"<name>"}
  (m = size in metres, used for the scale map, compare, ratios and quiz).

The first run needs internet only for the optional Google Fonts (Outfit, Space Grotesk);
the site falls back to system fonts if they cannot load.
