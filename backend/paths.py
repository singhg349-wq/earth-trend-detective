"""Location of the raw NASA / NOAA / Natural Earth downloads.

The raw archive is not part of the repository. Only the ETL scripts and the
tests that rebuild from source data need it; the app and the other tests use the
processed files under ``data/``.

Set ``TRENDTRACE_RAW_DIR`` to the folder that holds the product folders
(``GPCPMON_3.3``, ``M2TMNXSLV_5.12.4``, ``M2TMNXAER_5.12.4``,
``GLDAS_NOAH10_M_2.1``, ``ERSST_6``, ``NaturalEarth_5.1.1``).
``scripts/check_giovanni.py`` also reads its two Giovanni CSV exports from the
top of that folder. When the variable is unset or empty, ``data/raw`` inside the
repository is used (ignored by git).
"""
import os
from pathlib import Path

ENV_VAR = "TRENDTRACE_RAW_DIR"
_DEFAULT = Path(__file__).resolve().parents[1] / "data" / "raw"

RAW_DIR = Path(os.environ.get(ENV_VAR) or _DEFAULT).expanduser()
