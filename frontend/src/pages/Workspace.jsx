import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Workspace.css';

const Workspace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState(null);
  const [channels, setChannels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [channelName, setChannelName] = useState('');

  useEffect(() => {
    fetchWorkspace();
    fetchChannels();
  }, [id]);

  const fetchWorkspace = async () => {
    try {
      const { data } = await axios.get(`/api/workspaces/${id}`);
      setWorkspace(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchChannels = async () => {
    try {
      const { data } = await axios.get(`/api/channels/workspace/${id}`);
      setChannels(data);
    } catch (error) {
      console.error(error);
    }
  };

  const createChannel = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/channels', { name: channelName, workspace: id });
      setShowModal(false);
      setChannelName('');
      fetchChannels();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteChannel = async (channelId) => {
    if (!confirm('Delete this channel?')) return;
    try {
      await axios.delete(`/api/channels/${channelId}`);
      fetchChannels();
    } catch (error) {
      console.error(error);
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(workspace.inviteCode);
    alert('Invite code copied!');
  };

  return (
    <div className="workspace-page">
      <header>
        <button onClick={() => navigate('/dashboard')} className="btn-back">← Back</button>
        <h1>{workspace?.name}</h1>
        <button onClick={() => setShowInvite(true)} className="btn-invite">Invite</button>
      </header>

      <div className="workspace-layout">
        <aside className="sidebar">
          <div className="sidebar-header">
            <h3>Channels</h3>
            <button onClick={() => setShowModal(true)} className="btn-add">+</button>
          </div>
          <div className="channels-list">
            {channels.map((channel) => (
              <div key={channel._id} className="channel-item">
                <span onClick={() => navigate(`/channel/${channel._id}`)} className="channel-name">
                  # {channel.name}
                </span>
                <button onClick={() => deleteChannel(channel._id)} className="btn-delete-small">×</button>
              </div>
            ))}
          </div>
        </aside>

        <main className="main-content">
          <div className="welcome">
            <h2>Welcome to {workspace?.name}</h2>
            <p>{workspace?.description}</p>
            <p>Select a channel to start chatting or create a new one!</p>
          </div>
        </main>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Create Channel</h2>
            <form onSubmit={createChannel}>
              <input
                type="text"
                placeholder="Channel Name"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                required
              />
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Create</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showInvite && (
        <div className="modal">
          <div className="modal-content">
            <h2>Invite Members</h2>
            <p>Share this code with your team:</p>
            <div className="invite-code">{workspace?.inviteCode}</div>
            <div className="modal-actions">
              <button onClick={copyInviteCode} className="btn-primary">Copy Code</button>
              <button onClick={() => setShowInvite(false)} className="btn-cancel">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Workspace;
