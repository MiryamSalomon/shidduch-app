"""
Logging Configuration
=====================
Sets up rotating daily log files with automatic 7-day cleanup.

Log files are written to ``logs/`` (relative to the working directory,
typically ``backend/``). A new file is created each day; files older than
7 days are deleted automatically.

Usage::

    from app.logging_config import setup_logging
    setup_logging(log_level="INFO")
"""

import logging
import logging.handlers
from pathlib import Path


def setup_logging(log_level: str = "INFO", log_dir: str = "logs") -> None:
    """
    Configure the root logger to write to both stdout and a daily rotating file.

    Args:
        log_level: One of DEBUG, INFO, WARNING, ERROR, CRITICAL.
        log_dir:   Directory where log files are stored. Created if missing.
    """
    log_path = Path(log_dir)
    log_path.mkdir(parents=True, exist_ok=True)

    level = getattr(logging, log_level.upper(), logging.INFO)

    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    # Daily rotating file — rolls over at midnight, keeps 7 backups.
    file_handler = logging.handlers.TimedRotatingFileHandler(
        filename=log_path / "app.log",
        when="midnight",
        interval=1,
        backupCount=7,
        encoding="utf-8",
        utc=False,
    )
    file_handler.suffix = "%Y-%m-%d"  # e.g. app.log.2026-05-03
    file_handler.setFormatter(formatter)

    # Console handler so logs still appear in the terminal.
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)

    root_logger = logging.getLogger()
    root_logger.setLevel(level)

    # Avoid duplicate handlers if setup_logging is called more than once.
    if not root_logger.handlers:
        root_logger.addHandler(file_handler)
        root_logger.addHandler(console_handler)
    else:
        root_logger.handlers.clear()
        root_logger.addHandler(file_handler)
        root_logger.addHandler(console_handler)

    # Suppress overly verbose third-party loggers at DEBUG level.
    logging.getLogger("uvicorn.access").setLevel(logging.INFO)
    logging.getLogger("motor").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)
