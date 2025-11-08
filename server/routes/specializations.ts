import { RequestHandler } from "express";
import { Specialization } from "../models";
import { dbReady } from "../db/connection";

export const getSpecializations: RequestHandler = async (req, res) => {
  if (!dbReady()) return res.status(503).json({ error: "Database not connected" });

  try {
    const specs = await Specialization.find().sort({ name: 1 });
    return res.json(specs);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch specializations" });
  }
};
