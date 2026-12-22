# Original art

`characters/`: the character images as first supplied (about 240 × 430 px). They were too small for
sharp close-ups on Retina screens and phones, so the copies in `public/characters/` are these
same images enlarged 4× with Real-ESRGAN (the x4plus-anime model, made for cartoon art), which
redraws the outlines crisply instead of stretching them.

When the designer sends bigger originals (at least 1000 px tall), put them straight into
`public/characters/` with the same file names; nothing else needs to change.
