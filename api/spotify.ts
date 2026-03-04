import { VercelRequest, VercelResponse } from "@vercel/node";
import axios from "axios";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { action, searchQuery, artistId } = req.query;

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "API key is not configured" });
  }

  try {
    if (action === "search") {
      const options = {
        method: "GET",
        url: "https://spotify23.p.rapidapi.com/search/",
        params: {
          q: searchQuery,
          type: "artist",
          offset: "0",
          limit: "10",
          numberOfTopResults: "5",
        },
        headers: {
          "X-RapidAPI-Key": apiKey,
          "X-RapidAPI-Host": "spotify23.p.rapidapi.com",
        },
      };
      const response = await axios.request(options);
      return res.status(200).json(response.data);
    } else if (action === "singles") {
      const options = {
        method: "GET",
        url: "https://spotify23.p.rapidapi.com/artist_singles/",
        params: {
          id: artistId,
          offset: "0",
          limit: "20",
        },
        headers: {
          "X-RapidAPI-Key": apiKey,
          "X-RapidAPI-Host": "spotify23.p.rapidapi.com",
        },
      };
      const response = await axios.request(options);
      return res.status(200).json(response.data);
    } else {
      return res.status(400).json({ error: "Invalid action parameter" });
    }
  } catch (error: any) {
    console.error("API Route Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch data from RapidAPI" });
  }
}
