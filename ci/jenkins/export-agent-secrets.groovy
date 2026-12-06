// Runs at each controller start: writes each inbound agent's secret to the volume
// shared with the agent containers, so they connect without copying secrets by hand.
import jenkins.model.Jenkins
import hudson.slaves.SlaveComputer

def dir = new File('/agent-secrets')
Jenkins.get().nodes.each { node ->
  def computer = node.toComputer()
  if (computer instanceof SlaveComputer) {
    new File(dir, node.nodeName).text = computer.jnlpMac
  }
}
