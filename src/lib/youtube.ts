import { createServerFn } from "@tanstack/react-start";

export const loadVideos = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return null;
  try {
    const api = async (resource: string, params: Record<string,string>) => {
      const response = await fetch("https://www.googleapis.com/youtube/v3/" + resource + "?" + new URLSearchParams({...params,key}));
      if (!response.ok) throw new Error("YouTube unavailable");
      return response.json();
    };
    const seed = await api("videos",{part:"snippet",id:"RN99MrqA1ro"});
    const channel = seed.items?.[0]?.snippet?.channelId;
    if (!channel) return null;
    const channels = await api("channels",{part:"contentDetails",id:channel});
    const uploads = channels.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    const playlists = await api("playlists",{part:"snippet",channelId:channel,maxResults:"50"});
    const find = (name:string) => playlists.items?.find((p:any)=>p.snippet.title.trim().toLowerCase()===name.toLowerCase())?.id;
    const ids = async (id:string|undefined):Promise<string[]> => {
      if (!id) return [];
      const p = await api("playlistItems",{part:"contentDetails",playlistId:id,maxResults:"50"});
      return p.items.map((v:any)=>v.contentDetails.videoId);
    };
    const [all,featured,journey] = await Promise.all([ids(find("All Videos") || uploads),ids(find("Featured Videos")),ids(find("30-Day Journey"))]);
    const unique = [...new Set([...all,...featured,...journey])];
    const results = await Promise.all(Array.from({length:Math.ceil(unique.length/50)},(_,i)=>api("videos",{part:"snippet,statistics,status,contentDetails",id:unique.slice(i*50,i*50+50).join(",")})));
    const videos = results.flatMap(r=>r.items).filter(v=>v.status.privacyStatus==="public" && v.status.embeddable && (()=>{const m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(v.contentDetails.duration);return !!m && (Number(m[1]||0)*3600+Number(m[2]||0)*60+Number(m[3]||0))>180;})()).map(v=>({id:String(v.id),title:String(v.snippet.title),image:String(v.snippet.thumbnails.maxres?.url || v.snippet.thumbnails.high?.url || v.snippet.thumbnails.default.url),views:Number(v.statistics.viewCount||0)}));
    const select = (list:string[]) => list.flatMap(id=>videos.filter(v=>v.id===id));
    return {channel:String(channel),all:select(all),featured:featured.length?select(featured):select(all).slice(0,3),journey:select(journey),popular:select(all).sort((a,b)=>b.views-a.views).slice(0,6)};
  } catch { return null; }
});
