import Client from "../models/Client.js";

export const createClient = async (req, res) => {
  const client = await Client.create(req.body);
  res.json(client);
};

export const getClients = async (req, res) => {
  const clients = await Client.find();
  res.json(clients);
};