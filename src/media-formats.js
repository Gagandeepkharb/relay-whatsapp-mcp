// Put before every `-i` that opens someone's file. ffmpeg decides by itself what a file is, whatever its name or type says, and
// some text files are playlists that make it open other files. Only real pictures, sound and video are allowed, so
// a file sent to one chat can't pull in a file from another. scripts/media-worker.py has the same list.
export const MEDIA_FORMATS = 'image2,jpeg_pipe,png_pipe,webp_pipe,webp,webp_anim,bmp_pipe,tiff_pipe,gif,apng,mov,matroska,avi,asf,flv,mpeg,mpegts,ogg,mp3,wav,w64,flac,aac,aiff,amr,amrnb,amrwb,caf';
export const SAFE_INPUT = ['-format_whitelist', MEDIA_FORMATS];
