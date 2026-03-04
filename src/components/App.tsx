import React, { useState } from "react";
import axios from "axios";
import Playlist from "./Playlist";
import { CircularProgress } from "@mui/material";
import Header from "./Header";

// Type definition for a Track object
export interface TrackItem {
  releases: {
    items: Array<{
      id: string;
      name: string;
      coverArt: {
        sources: Array<{
          url: string;
        }>;
      };
    }>;
  };
}

const extractArtistId = (spotifyUri: string): string | null => {
  const parts = spotifyUri.split(":");
  return parts[2] || null;
};

const App: React.FC = () => {
  const [albumdata, setalbumdata] = useState<TrackItem[]>([]);
  const [artistdp, setartistdp] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [head, setname] = useState<string>("");
  const [isloading, setloading] = useState<boolean>(false);

  const fetchData = async () => {
    try {
      setloading(true);
      
      // Hit local API instead of RapidAPI
      const response = await axios.get("/api/spotify", {
        params: { action: "search", searchQuery }
      });
      
      const artistNode = response.data.artists.items[0].data;
      setname(artistNode.profile.name);
      setartistdp(artistNode.visuals.avatarImage.sources[0].url);
      
      const spotifyUri = artistNode.uri;
      const artistId = extractArtistId(spotifyUri);
      console.log("Artist ID:", artistId);
      
      const singlesResponse = await axios.get("/api/spotify", {
        params: { action: "singles", artistId }
      });
      
      console.log(singlesResponse.data);
      const items = singlesResponse.data.data.artist.discography.singles.items;
      setalbumdata(items);
      setloading(false);
    } catch (error) {
      console.error(error);
      setloading(false);
    }
  };

  return (
    <div>
      <Header />
      <div className="intag">
        <input
          type="text"
          value={searchQuery}
          placeholder="Search your favourite artist"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setSearchQuery(e.target.value);
          }}
        />
        <button onClick={fetchData}>Search</button>
      </div>
      {isloading && (
        <div className="load">
          <CircularProgress color="success" />
        </div>
      )}

      {albumdata.length > 0 && <Playlist track={albumdata} head={head} dp={artistdp} />}
    </div>
  );
};

export default App;
