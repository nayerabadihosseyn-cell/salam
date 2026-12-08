"""Calculations and input handling for lines in slope-intercept form."""
import math


def number(raw, default):
    """Parse a finite coefficient in [-20, 20], or return the default."""
    try:
        value = float(raw.replace('−', '-').translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')))
        if not math.isfinite(value) or abs(value) > 20:
            raise ValueError
        return value
    except (ValueError, AttributeError):
        return default


def line_value(m, b, x):
    """Return y at x for y = mx + b."""
    return m * x + b


def direction(m):
    """Describe how a line behaves as x increases."""
    return 'صعودی' if m > 0 else 'نزولی' if m < 0 else 'افقی'
