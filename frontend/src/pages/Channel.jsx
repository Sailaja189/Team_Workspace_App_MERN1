import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import './Channel.css';

const socket = io('http://localhost:5001');

const Channel = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    fetchTasks();
    socket.emit('join-channel', id);

    socket.on('new-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('task-updated', () => {
      fetchTasks();
    });

    return () => {
      socket.off('new-message');
      socket.off('task-updated');
    };
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data } = await axios.get(`/api/messages/channel/${id}`);
      setMessages(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTasks = async () => {
    try {
      const { data } = await axios.get(`/api/tasks/channel/${id}`);
      setTasks(data);
    } catch (error) {
      console.error(error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const { data } = await axios.post('/api/messages', {
        content: newMessage,
        channel: id,
      });
      socket.emit('send-message', data);
      setNewMessage('');
    } catch (error) {
      console.error(error);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/tasks', {
        title: taskTitle,
        description: taskDesc,
        channel: id,
      });
      setShowTaskModal(false);
      setTaskTitle('');
      setTaskDesc('');
      fetchTasks();
      socket.emit('task-update', { channel: id });
    } catch (error) {
      console.error(error);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await axios.put(`/api/tasks/${taskId}`, { status });
      fetchTasks();
      socket.emit('task-update', { channel: id });
    } catch (error) {
      console.error(error);
    }
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try {
      await axios.delete(`/api/tasks/${taskId}`);
      fetchTasks();
      socket.emit('task-update', { channel: id });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="channel-page">
      <header>
        <button onClick={() => navigate(-1)} className="btn-back">← Back</button>
        <div className="tabs">
          <button
            className={activeTab === 'chat' ? 'active' : ''}
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </button>
          <button
            className={activeTab === 'tasks' ? 'active' : ''}
            onClick={() => setActiveTab('tasks')}
          >
            Tasks
          </button>
        </div>
      </header>

      {activeTab === 'chat' && (
        <div className="chat-container">
          <div className="messages">
            {messages.map((msg) => (
              <div
                key={msg._id}
                className={`message ${msg.sender._id === user?._id ? 'own' : ''}`}
              >
                <div className="message-header">
                  <strong>{msg.sender.name}</strong>
                  <span className="time">
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={sendMessage} className="message-input">
            <input
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="tasks-container">
          <div className="tasks-header">
            <h2>Tasks</h2>
            <button onClick={() => setShowTaskModal(true)} className="btn-primary">
              + Add Task
            </button>
          </div>

          <div className="tasks-board">
            {['todo', 'in-progress', 'done'].map((status) => (
              <div key={status} className="task-column">
                <h3>{status.replace('-', ' ').toUpperCase()}</h3>
                {tasks
                  .filter((task) => task.status === status)
                  .map((task) => (
                    <div key={task._id} className="task-card">
                      <h4>{task.title}</h4>
                      <p>{task.description}</p>
                      <div className="task-actions">
                        {status !== 'done' && (
                          <button
                            onClick={() =>
                              updateTaskStatus(
                                task._id,
                                status === 'todo' ? 'in-progress' : 'done'
                              )
                            }
                            className="btn-move"
                          >
                            →
                          </button>
                        )}
                        <button
                          onClick={() => deleteTask(task._id)}
                          className="btn-delete-small"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {showTaskModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Create Task</h2>
            <form onSubmit={createTask}>
              <input
                type="text"
                placeholder="Task Title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                required
              />
              <textarea
                placeholder="Description"
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
              />
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Create</button>
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="btn-cancel"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Channel;
