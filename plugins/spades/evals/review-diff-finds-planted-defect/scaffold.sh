#!/usr/bin/env bash
# Builds this case's fixture; ../_fixture/build.sh describes the variants.
exec "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../_fixture/build.sh" planted-diff
