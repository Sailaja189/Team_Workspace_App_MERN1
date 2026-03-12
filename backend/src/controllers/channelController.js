import Channel from '../models/Channel.js';

export const createChannel = async (req, res) => {
  try {
    const { name, description, workspace } = req.body;

    const channel = await Channel.create({
      name,
      description,
      workspace,
    });

    res.status(201).json(channel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getChannels = async (req, res) => {
  try {
    const channels = await Channel.find({ workspace: req.params.workspaceId });
    res.json(channels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteChannel = async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);

    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    await channel.deleteOne();
    res.json({ message: 'Channel deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
