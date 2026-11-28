# Security policy

## Reporting a problem

Please report security problems privately, not in a public issue or pull request.

Use GitHub's private vulnerability reporting: on the repository page, open **Security**, then
**Report a vulnerability**. Only the maintainers can see the report.

Report it this way if you find:

- a secret in the repository or its history (a password, key or token);
- a way for a loaded design file, or anything else the page reads, to run code in the viewer's browser;
- personal data that should not be public.

You will get an answer within 7 days. Please give us a reasonable time to fix it before you talk
about it in public.

## Scope notes

- stick-maker is a static page with no server. Design files and design codes are untrusted input:
  the page must only read known parameters from them, and must never insert their text as HTML.
- Problems in three.js or the browser itself go to those projects, not here.
