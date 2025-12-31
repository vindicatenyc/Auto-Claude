"""
Tests for menu rendering and terminal state.

Tests the interactive menu system and terminal scrolling fixes.
"""

import os
from unittest.mock import patch

import pytest

from apps.backend.ui import capabilities
from apps.backend.ui.menu import MenuOption, select_menu


def test_simple_menus_env_var():
    """AUTO_CLAUDE_SIMPLE_MENUS should disable interactive menus."""
    with patch.dict(os.environ, {"AUTO_CLAUDE_SIMPLE_MENUS": "true"}):
        # Re-import to pick up new env var
        import importlib

        importlib.reload(capabilities)
        assert not capabilities.supports_interactive_menus()


def test_simple_menus_env_var_variations():
    """Test various true values for AUTO_CLAUDE_SIMPLE_MENUS."""
    for value in ["true", "1", "yes", "on", "TRUE", "Yes"]:
        with patch.dict(os.environ, {"AUTO_CLAUDE_SIMPLE_MENUS": value}):
            import importlib

            importlib.reload(capabilities)
            assert (
                not capabilities.supports_interactive_menus()
            ), f"Failed for value: {value}"


def test_ci_detection():
    """CI environments should use simple menus."""
    ci_vars = [
        "CI",
        "GITHUB_ACTIONS",
        "GITLAB_CI",
        "JENKINS_HOME",
        "CIRCLECI",
        "TRAVIS",
        "BUILDKITE",
    ]

    for ci_var in ci_vars:
        with patch.dict(os.environ, {ci_var: "true"}):
            import importlib

            importlib.reload(capabilities)
            assert (
                not capabilities.supports_interactive_menus()
            ), f"Failed to detect CI var: {ci_var}"


def test_dumb_terminal_detection():
    """Dumb terminals should use simple menus."""
    dumb_terms = ["dumb", "emacs", "unknown"]

    for term in dumb_terms:
        with patch.dict(os.environ, {"TERM": term}):
            import importlib

            importlib.reload(capabilities)
            assert (
                not capabilities.supports_interactive_menus()
            ), f"Failed to detect dumb TERM: {term}"


def test_interactive_menus_enabled_by_default():
    """Interactive menus should be enabled by default in interactive terminals."""
    # Clear all env vars that would disable it
    with patch.dict(
        os.environ,
        {
            "AUTO_CLAUDE_SIMPLE_MENUS": "false",
            "ENABLE_FANCY_UI": "true",
            "TERM": "xterm-256color",
        },
        clear=True,
    ):
        with patch("sys.stdin.isatty", return_value=True):
            import importlib

            importlib.reload(capabilities)
            # This would be True in a real TTY, but in tests stdin.isatty() is mocked
            assert capabilities.supports_interactive_menus()


def test_fallback_menu_format():
    """Fallback menu should render without ANSI cursor movement codes."""
    from io import StringIO
    from unittest.mock import patch

    # Create simple menu options
    options = [
        MenuOption(key="opt1", label="Option 1", description="First option"),
        MenuOption(key="opt2", label="Option 2", description="Second option"),
    ]

    # Mock stdin to provide input "1"
    with patch("sys.stdin", StringIO("1\n")):
        # Mock stdout to capture output
        with patch("sys.stdout", new_callable=StringIO) as mock_stdout:
            # Force simple menus
            with patch.dict(os.environ, {"AUTO_CLAUDE_SIMPLE_MENUS": "true"}):
                import importlib

                from apps.backend.ui import menu

                importlib.reload(menu)

                # This should use fallback menu
                result = menu._fallback_menu("Test Menu", options, allow_quit=False)

                assert result == "opt1"

                output = mock_stdout.getvalue()

                # Verify no upward cursor movement codes
                assert "\033[" not in output or "\033[A" not in output, (
                    "Fallback menu should not use cursor movement codes"
                )

                # Verify menu structure is present
                assert "Test Menu" in output
                assert "Option 1" in output
                assert "Option 2" in output
                assert "First option" in output


def test_enable_fancy_ui_false_disables_menus():
    """ENABLE_FANCY_UI=false should disable interactive menus."""
    with patch.dict(os.environ, {"ENABLE_FANCY_UI": "false"}):
        import importlib

        importlib.reload(capabilities)
        assert not capabilities.supports_interactive_menus()


def test_interactive_menus_constant_cached():
    """INTERACTIVE_MENUS constant should be cached at import time."""
    # First import with simple menus enabled
    with patch.dict(os.environ, {"AUTO_CLAUDE_SIMPLE_MENUS": "true"}):
        import importlib

        importlib.reload(capabilities)
        assert capabilities.INTERACTIVE_MENUS is False

    # Change env var but constant should still be False until reload
    with patch.dict(os.environ, {"AUTO_CLAUDE_SIMPLE_MENUS": "false"}):
        # Don't reload - constant should still be cached as False
        assert capabilities.INTERACTIVE_MENUS is False

        # Now reload
        importlib.reload(capabilities)
        # After reload, it should update (if stdin is TTY)
        # In test environment this may still be False due to non-TTY stdin
        assert isinstance(capabilities.INTERACTIVE_MENUS, bool)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
