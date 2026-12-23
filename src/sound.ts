import { SOUND_VOLUME } from './config';

const names =['move','merge','click','start','error','win','lose'] as const;
export type SoundName = (typeof names)[number];

const sounds = new Map(
    names.map((name)=> {
        const audio = new Audio(`./sounds/${name}.mp3`);
        audio.preload = 'auto';
        audio.volume = SOUND_VOLUME;
        return [name, audio] as const;
    }),
);

let muted = false;

export function toggleMuted(){
    muted = !muted;
    for(const audio of sounds.values()) 
        audio.muted = muted;
    return muted;
}

export function playSound(name: SoundName){
    const audio = sounds.get(name);
    if(!audio) throw new Error(`Sound ${name} not found`);
    audio.currentTime = 0;
    audio.play().catch(()=>{}); 
}