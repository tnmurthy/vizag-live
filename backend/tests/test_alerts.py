"""
AlertsAgent contract.

The previous test asserted that get_active_alerts returned a hard-coded
critical "Heavy Rain Warning: Flash flood risk in Gajuwaka Ward 65", which
was served as a live alert on /alerts/hyperlocal and the notices page. These
tests pin the opposite: no invented alerts (docs/DATA_STANDARDS.md, rules 1
and 4), and no Supabase connection just to construct the agent.
"""
import unittest
from unittest.mock import MagicMock, patch

from agents.alerts_agent import AlertsAgent


class TestAlertsAgent(unittest.TestCase):
    def test_constructing_the_agent_does_not_connect(self):
        with patch("agents.alerts_agent.create_client") as mock_create_client:
            AlertsAgent()
        mock_create_client.assert_not_called()

    def test_no_invented_alerts(self):
        alerts = AlertsAgent().get_active_alerts("gvmc-65")
        self.assertEqual(alerts, [])

    def test_client_is_created_once_on_first_use(self):
        with patch("agents.alerts_agent.create_client") as mock_create_client:
            mock_create_client.return_value = MagicMock()
            agent = AlertsAgent()
            first = agent.sb
            second = agent.sb
        mock_create_client.assert_called_once()
        self.assertIs(first, second)


if __name__ == "__main__":
    unittest.main()
