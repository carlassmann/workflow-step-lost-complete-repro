#!/bin/sh
# Builds @convex-dev/workpool from PR #280 (527f567), which has no published build, then installs.
set -e
rm -rf vendor && mkdir vendor
git clone -q https://github.com/convex/workpool.git vendor/workpool
cd vendor/workpool
git fetch -q origin 527f567eea5df621456666544067382e86f57c2e
git checkout -q 527f567eea5df621456666544067382e86f57c2e
npm ci --ignore-scripts && npm run build && npm pack --pack-destination ..
cd ../..
npm install
