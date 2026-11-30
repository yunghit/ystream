export type MediaKind = 'movie' | 'series' | 'anime' | 'live';
export type MediaItem = { id: string; title: string; kind: MediaKind; year: number; rating: number; runtime: string; genres: string[]; description: string; image: string; badge?: string; episodes?: number; streamUrl?: string };
export type Channel = { id: string; name: string; group: string; country: string; logo: string; now: string; next: string; start: string; end: string; url?: string };

const image = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
export const catalog: MediaItem[] = [
  { id:'bbb', title:'Big Buck Bunny', kind:'movie', year:2008, rating:8.2, runtime:'9m 56s', genres:['Animation','Comedy'], description:'A Blender Foundation open movie about a rabbit and three mischievous squirrels.', image:image('photo-1534447677768-be436bb09401'), badge:'OPEN MOVIE', streamUrl:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
  { id:'elephants-dream', title:'Elephants Dream', kind:'movie', year:2006, rating:7.7, runtime:'10m 53s', genres:['Animation','Sci-Fi'], description:'Two characters travel through a surreal machine world in the first Blender Open Movie.', image:image('photo-1446776811953-b23d57bd21aa'), badge:'OPEN MOVIE', streamUrl:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' },
  { id:'sintel', title:'Sintel', kind:'movie', year:2010, rating:8.1, runtime:'14m 48s', genres:['Animation','Fantasy'], description:'A young woman searches for her lost dragon companion.', image:image('photo-1518709268805-4e9042af2176'), badge:'OPEN MOVIE', streamUrl:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' },
  { id:'tears-of-steel', title:'Tears of Steel', kind:'movie', year:2012, rating:7.9, runtime:'12m 14s', genres:['Sci-Fi','Open Movie'], description:'A science-fiction short from the Blender Institute.', image:image('photo-1451187580459-43490279c0fa'), badge:'OPEN MOVIE', streamUrl:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4' },
  { id:'orbit', title:'Orbit of Silence', kind:'movie', year:2025, rating:8.7, runtime:'2h 08m', genres:['Sci-Fi','Drama'], description:'When Earth goes quiet, a solitary engineer deciphers a signal pulsing from the edge of the solar system.', image:image('photo-1446776811953-b23d57bd21aa'), badge:'YSTREAM ORIGINAL' },
  { id:'glass', title:'Glass Harbour', kind:'series', year:2024, rating:8.3, runtime:'4 Seasons', genres:['Mystery','Crime'], description:'An investigative journalist returns to a coastal town where every reflection hides a different truth.', image:image('photo-1500534623283-312aade485b7'), episodes:32 },
  { id:'nova', title:'Nova Protocol', kind:'movie', year:2025, rating:7.9, runtime:'1h 51m', genres:['Action','Thriller'], description:'A retired courier gets one final delivery: a device that can rewrite the night sky.', image:image('photo-1444703686981-a3abbc4d4fe3') },
  { id:'shrine', title:'The Last Shrine', kind:'anime', year:2025, rating:9.1, runtime:'24m', genres:['Fantasy','Adventure'], description:'A mapmaker and a spirit fox race to find the last shrine before the world forgets its name.', image:image('photo-1518709268805-4e9042af2176'), badge:'NEW EPISODE', episodes:12 },
  { id:'afterlight', title:'Afterlight', kind:'series', year:2023, rating:8.5, runtime:'2 Seasons', genres:['Drama','Romance'], description:'In a city that never sleeps, five strangers find their lives connected by a midnight radio show.', image:image('photo-1497366754035-f200968a6e72'), episodes:16 },
  { id:'wild', title:'Wild Current', kind:'movie', year:2024, rating:7.6, runtime:'1h 42m', genres:['Documentary','Nature'], description:'Follow a river from mountain ice to open ocean and the people who protect its course.', image:image('photo-1433086966358-54859d0ed716') },
  { id:'eclipse', title:'Eclipse Academy', kind:'anime', year:2024, rating:8.8, runtime:'24m', genres:['Action','School'], description:'Students with borrowed powers learn that their idyllic academy was built above a sealed star.', image:image('photo-1511497584788-876760111969'), episodes:24 },
  { id:'caelum', title:'Caelum 9', kind:'series', year:2025, rating:8.0, runtime:'1 Season', genres:['Sci-Fi','Adventure'], description:'The first civilians on Mars encounter a signal no human could have sent.', image:image('photo-1451187580459-43490279c0fa'), episodes:10 },
  { id:'lowtide', title:'Low Tide', kind:'movie', year:2022, rating:7.4, runtime:'1h 36m', genres:['Drama','Indie'], description:'Two siblings rebuild a weathered family cinema while a storm gathers offshore.', image:image('photo-1507525428034-b723cf961d3e') }
];

export const channels: Channel[] = [
  { id:'sport1',name:'Apex Sports',group:'Sports',country:'Global',logo:'AP',now:'World Athletics: Diamond Final',next:'The Wrap',start:'18:00',end:'20:15' },
  { id:'news1',name:'Northstar News',group:'News',country:'United Kingdom',logo:'NN',now:'The Evening Brief',next:'World Report',start:'19:00',end:'20:00' },
  { id:'culture',name:'Cultura',group:'Entertainment',country:'France',logo:'CU',now:'Cinema, Remastered',next:'The Interview',start:'18:30',end:'20:00' },
  { id:'sport2',name:'Summit Live',group:'Sports',country:'South Africa',logo:'SL',now:'Mountain Biking World Tour',next:'Matchday',start:'17:30',end:'19:30' },
  { id:'world',name:'WorldView',group:'News',country:'United States',logo:'WV',now:'The Global Desk',next:'Nightline',start:'18:00',end:'19:00' },
  { id:'screen',name:'Open Screen',group:'Entertainment',country:'Global',logo:'OS',now:'Creative Commons Showcase',next:'Short Film Club',start:'19:00',end:'20:30' }
];

export const parseM3U = (text: string): Channel[] => {
  const lines = text.split(/\r?\n/); const parsed: Channel[] = [];
  for (let index=0; index<lines.length; index++) if(lines[index].startsWith('#EXTINF')) {
    const info=lines[index]; const next=lines[index+1]?.trim(); if (!next || next.startsWith('#')) continue;
    const attr=(name:string) => info.match(new RegExp(`${name}="([^"]*)"`))?.[1] || '';
    let url: URL; try { url = new URL(next); if (url.protocol !== 'https:' || url.username || url.password) continue; } catch { continue; }
    parsed.push({ id:`custom-${index}`, name:info.split(',').pop()?.trim() || 'Untitled channel', group:attr('group-title') || 'Imported', country:attr('tvg-country') || 'Unknown', logo:attr('tvg-logo') || 'TV', now:'No programme information', next:'No EPG data', start:'', end:'', url:url.href });
  } return parsed;
};

export const demoM3U = '#EXTM3U\n#EXTINF:-1 tvg-country="Global" group-title="Community",Open Screen Sample\nhttps://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4\n#EXTINF:-1 tvg-country="South Africa" group-title="Sports",Community Sports\nhttps://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4';
