# Security policy

## Supported versions

The `master` branch and the rolling `latest` GitHub Release are supported. Security fixes are applied to the default branch first.

## Reporting a vulnerability

Do not disclose security vulnerabilities in public GitHub issues.

Please report privately through GitHub's private security advisory workflow for
this repository when available, or contact the maintainer through the channels
listed on <https://github.com/hieudoanm>.

Include reproduction steps, affected versions or commits, platform details, and
any relevant logs with secrets and personal data removed.

## Security posture

- the app reads local system information only and displays it — it writes
  nothing and changes nothing;
- no network access, no telemetry;
- system queries use documented macOS APIs.

## Sensitive areas

Extra review is required for changes involving:

- shelling out to system utilities (argument injection);
- parsing of system command output;
- any write operation (there should be none beyond user settings).
