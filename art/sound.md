# Sound archive

OpenAI Sound generated original instrumental music, sound effects, atmosphere and speech for this game. The two fictional characters were cast separately with VoiceCaster. No outside song, sample, game audio or voice recording was provided. The tools need no account, key or voice provider when building or running the game.

## Cast and dialogue

Edie has a brisk, affectionate English delivery and addresses the car as an old friend. The audio tour is a carefully composed museum guide whose pacing hardly changes under gravity. Each voice was rendered dry in three sessions covering the opening, exhibits and falls. The film also uses three special lines from the guide session. The main game selects reactions from its local library through [the tour director](../source/sound.js).

The finished [transcript](../site/media/audio-tour.txt) and [cue table](../source/spoken.js) include the spoken English for each clip. The table stores the speaker, recording length in seconds and displayed text. The film has a [descriptive transcript](../site/media/trailer.txt) and [timed captions](../site/media/trailer.vtt).

After listening, the selected lines were cut at natural pauses, high-pass filtered at 78 Hz, levelled, given short fades and encoded as 48 kHz MP3s. The WAV and MP3 previews of Edie and the guide are isolated from the game mix. Stereo wind loops under the car. The grunts of rubber, glassy warning, shattering crockery, mechanical impacts and different release sounds are edited from individual effects sessions. Changes in gain, pitch and pan follow actual simulation events.

## Music and effects

The game ships three instrumental scores in [site/media/score](../site/media/score) and 17 effects in [site/media/foley](../site/media/foley). The film has a separate [lossless stereo score](film-score.flac). The [film mix](../tools/mix-film.mjs) times the same local effects and dialogue to the recorded action and eases the music under speech. Source music has natural endings, with pauses between selections so the tour has space.

## Sound direction

These are the creative directions sent to Sound. Durations describe the requested takes, before trimming. The performances are original generated material. The actual approved recordings are in this repository so that rebuilding the project never requires generation.

### Edie

A collection of separate, complete, intimate lines recorded for a comedy game. The passenger talks to the little elevator like an old and trusted friend. The elevator cable has snapped, which she takes in stride. Understated, wry, kind, never startled. Let the last syllable of each thought land gently. Close, consistent dry studio microphone, silence between lines.

### The audio tour

Individual dry studio lines of a museum audio tour. Supreme professional composure, calmly upbeat even when reporting a catastrophe. Natural, precise, brisk and subtly funny without smiling at the joke. A touch of humanity at the very end. Clean close centered mic with distinct pauses of silence between phrases.

### Forecourt overture · 76 s

Original instrumental game score recorded clearly by a small, dry acoustic ensemble, 112 BPM, graceful mischievous 1930s museum lobby two-step. Buoyant pizzicato double bass in two and delicate brushed snare, muted cornet and clarinet trading short syncopated rising phrases over cosy upright piano and gently plucked strings. A hint of dry bassoon comedy. Sophisticated catchy independent melodic lines. Warm chamber sound, plenty of air for dialogue. No vocals, no sound effects or applause. Start right on the beat. At 24 seconds shift to a playful chromatic minor-key chase, at 44 seconds a more lyrical string and piano interlude, at 56 a joyous brass reprise with clarinet filigree. Resolve with a sly little two-note pizzicato cadence by 74 seconds. Clean natural tail.

### Balance · 86 s

Instrumental original chamber music for a comic balancing act in a 1930s museum. An elegant quick three-beat waltz with suspenseful pauses, staccato pizzicato strings plinking on uneven steps over walking double bass and a low mischievous bassoon. At 20 seconds a clockwork ostinato on muted felt piano and wooden blocks, at 39 seconds a swirling, tiptoeing clarinet variation in a minor key over the same string rhythm, at 66 seconds lively little ensemble stabs in a rising sequence. A soft harmonically resolved ending and two seconds of natural tail. Light, dry acoustic production. Plenty of space. Instrumental only, no voices.

### Updraft · 95 s

An original instrumental miniature for high altitude, golden hour above a city on a blustery day. Tender playful wooden piano with a low pizzicato cello pulse, lonely clarinet phrases that lift like small birds, fragile celesta and warm lilting chamber strings. A humane, melancholy but hopeful waltz, 92 bpm in three, lots of room. Begin intimately with just piano and clarinet. The strings open out into a heartfelt panoramic middle passage, then a last whimsical high clarinet line over a simple quiet cadence ending by 93 seconds, natural decay. Deliciously realistic clear acoustic live instrumental quartet sound, no singers, no percussion, no ambience.

### Film score · 56 s

Original instrumental theatrical trailer score. A fast and very funny 1930s orchestral caper in clean modern stereo by a nimble twelve-piece pit orchestra. 132 BPM. Open with two spaced piano and plucked double bass chords, a winking bassoon pick-up into a bouncing syncopated clarinet lead over plucked strings, brushes and piano. By 15 seconds add snappy muted trumpet responses and darting violins. A breath of silence at 26 seconds. Drop into a frantic descending woodwind chase with a slapstick trombone slide, then a triumphant broad and elegant rising brass theme with soaring strings at 39 seconds. Finish the whole performance with a joyous, sharply punctuated three-chord ending at 51 seconds and a very soft, comically late bassoon and pizzicato note, then silence. Full dynamics, warm acoustic, space in the midrange for dialogue. No voices, no vocals, no crowd, no sound effects.

### Mechanics · 19 s

An orderly sound effects library of individual foley sound effects, with silence between them. Antique brass elevator hardware and ceramic crockery. Rich and detailed direct studio sound, no ambience, no music and no voices.

### Porcelain · 4 s

Single clean sound effect: a heavy ceramic china dinner plate crashes on a stone floor with a sharp 'KRRR-SHAAA', exploding into hundreds of tinkling little pieces scattering across the ground. Initial impact at 0.2 seconds, a distinct glassy clatter of small fragments follows and decays into clean silence. Isolated close microphone foley. No music, voices or other sounds.

### Rubber · 13 s

Foley sound effects sheet. Oversized flexible rubber plunger being pressed and pulled off a smooth plate. Funny strong isolated clean sounds in a dead silent studio, extremely close, tactile, short dry attacks. Each action clearly separate with a second of silence. No voices or music.

### Long fall · 9 s

Clean stereo cartoon cinema foley wind rush of a metal elevator plummeting very fast through open air. A short whistling whoosh increasing in intensity, a soft papery flapping flutter carried on the wind in the middle, taper away near the end. Only air and wind, no voice or music.

### Wind · 20 s

Seamless loop of gentle breeze passing through outdoor museum arches high above the street, soft wide airy hiss, mellow whistling of air through rails, distant faint city texture, no prominent events. Natural stereo ambience with no voices, no music and no horns. Start at full consistent sound, end at the same continuous unbroken wind level.
