import subprocess
import unittest
from unittest.mock import patch

import install_dependencies


class DependencyInstallTests(unittest.TestCase):
    def test_failed_mirror_retries_official_index(self):
        results = [subprocess.CompletedProcess([], 1), subprocess.CompletedProcess([], 0)]
        with patch.object(install_dependencies.subprocess, "run", side_effect=results) as run, patch("builtins.print"):
            with patch.object(install_dependencies.sys, "argv", ["installer", "-r", "requirements.txt"]):
                self.assertEqual(install_dependencies.main(), 0)
        self.assertEqual(run.call_count, 2)
        self.assertIn("https://pypi.org/simple", run.call_args_list[1].args[0])
        self.assertIn("requirements.txt", run.call_args_list[1].args[0])

    def test_both_indexes_failed_returns_failure(self):
        results = [subprocess.CompletedProcess([], 1), subprocess.CompletedProcess([], 2)]
        with patch.object(install_dependencies.subprocess, "run", side_effect=results), patch("builtins.print"):
            with patch.object(install_dependencies.sys, "argv", ["installer"]):
                self.assertEqual(install_dependencies.main(), 2)