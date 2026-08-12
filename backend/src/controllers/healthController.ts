import type { Request, Response } from "express";

export function getHealthHandler() {
  return (_req: Request, res: Response) => {
    res.json({ status: "ok", uptimeSeconds: Math.round(process.uptime()) });
  };
}
