#!/bin/sh
# Downloads images from Figma into ./assets. The links expire around 2027-01-04.
cd "$(dirname "$0")" && mkdir -p assets && cd assets || exit 1

get() { curl -sSfL "$P/$1" -o "$2" && echo "ok   $2" || echo "FAIL $2"; }

P=https://www.figma.com/api/mcp/asset/2ca9f1df-08e3-4e90-954b-2dffe4b12b89
get e3e50d87b23d5a34.png avatar.png
get 86c61743da5f1279.png imedia-mark.png
get fccef9252c177596.png uxmind-logo.png
get f29d04d10b410ff7.png self-logo.png
get 6fcf88583849535f.png cover-bam-dot-crack.png
get 5af488cec94ad8b4.png cover-agaveskool.png
get ada34281be625496.png cover-iwanto.png
get 908b2e2181e80026.png cover-interpretis.png
get b4377e198459e9be.png cover-kova-sonoma.png
get 582c304ea1157fce.png cover-associates.png
get d997daf11fb5b905.png cover-tactnib.png
get a06de1efd5027804.png cover-hey-ze.png
get 0e8a69ef7e49753f.png cover-euregio.png
get 4201657168d9c1a7.png cover-hi-tech-park.png
get 2b6b36f5bf45028b.png cover-sentine.png
get e2ea77a6de7cfd3d.png cover-storing-money.png
get d1137a8817b92b57.png cover-orbit.png
get 876c63479bc76fa8.png cover-sales.png
get 312c12d99823823d.png cover-vault.png

P=https://www.figma.com/api/mcp/asset/39ad9993-4d0a-41b0-9db6-b4a61606c648
get 67d5b7082ada12dd.png case-01.png
get 30291ae74ff01e3d.png case-02.png
get eb25c9d8cf683d90.png case-03.png
get dcd4944054e81b81.png case-04.png
get 16f866b5348c964a.png case-05.png
get f302a0878fd67295.png case-06.png
get 085206a1ec9f6000.png case-07.png
get 16cc924f94b909ad.png case-08.png
get c8bbc64b0bdd561d.png case-09.png
get e0979babfe0d5a02.png case-10.png
get 8c9e8559f848f992.png case-11.png
get 7728acbf797cdca1.png case-12.png
get 5a6da9583ade8c51.png case-13.png
get 9fb27f117b41055d.png case-14.png

# 404 and About
P=https://www.figma.com/api/mcp/asset/56e1ee29-87b4-45d5-8e2a-e862d3fcd90e
get fa38cff9c7ecea80.png avatar-404.png
get a35300ad2bb9cd4b.png past-1.png
get 4c6eae8ee8ba2c82.png past-2.png
get d8428f1b8cc47093.png past-3.png
get fa83e1b77b8ae26a.png vision-1.png
get c4cfb16e5fd81060.png vision-2.png
get e364952aa6583f75.png outside-1.png
get 39c2192724621470.png outside-2.png
