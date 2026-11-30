"""Generate the restored visual proposal. Edit build_visual_proposal.py for layouts.
Narrative reference: proposal-content.json. Evidence: part1/part2 files.
"""
from pathlib import Path
import runpy
if __name__ == "__main__":
    runpy.run_path(str(Path(__file__).with_name("build_visual_proposal.py")), run_name="__main__")
