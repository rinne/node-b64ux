Changelog
=========

Unreleased
----------

### Changed behaviour

- decode() throws "Bad b64u length" for input whose length is a
  multiple of four plus one. It returned undefined before.

### Other

- README: 'int8array' was misspelled; decode() errors documented.
- More tests: byte input against Node's own base64, typed array
  output and bad input.

3.0.0
-----

Published 2022-12-13. Earlier versions are not covered here; see the git
history.
