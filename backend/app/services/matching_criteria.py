"""
Loader for the shidduch matching skills.

Skills are stored as individual Markdown files in the skills/ folder,
one file per topic area. They are numbered (01_, 02_, ...) so they are
always loaded in the correct logical order.

The loader reads all files at call time so edits to any skill file take
effect on the next match run — no server restart required.
"""

from pathlib import Path

_SKILLS_DIR = Path(__file__).parent / "skills"


def load_matching_skill() -> str:
    """
    Load and combine all skill files from the skills/ directory.

    Files are loaded in alphabetical order (01_, 02_, ...) so the topic
    order is always consistent. Each file is separated by a divider line.

    Returns:
        A single string with all skill content combined, ready to inject
        into the Claude rerank prompt.
    """
    skill_files = sorted(_SKILLS_DIR.glob("*.md"))

    if not skill_files:
        raise FileNotFoundError(
            f"No skill files found in {_SKILLS_DIR}. "
            "Make sure the skills/ directory contains .md files."
        )

    sections = [f.read_text(encoding="utf-8") for f in skill_files]
    return "\n\n---\n\n".join(sections)
