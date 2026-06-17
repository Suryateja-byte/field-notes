"""Pytest bootstrap.

Loading this conftest puts the service root on ``sys.path`` so tests can
``import app...`` no matter which directory pytest is invoked from (e.g.
``pytest services/ai-triage-engine/tests`` from the repo root).
"""

import os
import sys

SERVICE_ROOT = os.path.dirname(os.path.abspath(__file__))
if SERVICE_ROOT not in sys.path:
    sys.path.insert(0, SERVICE_ROOT)
