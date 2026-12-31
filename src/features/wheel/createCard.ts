/*
  One card on the wheel: a still picture that becomes a video.
  Both end up in a texture, which is a picture stored on the graphics card.
*/

export type CardMedia = {
  /** Address of the still, shown until the video has a frame */
  poster: string
  /** Address of the video */
  video: string
}

export type Card = ReturnType<typeof createCard>

function createTexture(gl: WebGL2RenderingContext) {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  // Use smaller copies when the card is drawn small, so it doesn't shimmer
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  // Keep it sharp when seen at an angle, if this graphics card can
  const sharper = gl.getExtension('EXT_texture_filter_anisotropic')
  if (sharper) gl.texParameteri(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8)
  return texture
}

/** onNewFrame is called each time the video has a new picture to show */
export function createCard(gl: WebGL2RenderingContext, media: CardMedia, onNewFrame: () => void) {
  const texture = createTexture(gl)
  let ready = false
  let stopped = false

  function upload(picture: TexImageSource) {
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    gl.generateMipmap(gl.TEXTURE_2D)
    ready = true
  }

  // On the wheel we only copy this video's frames. An open case study shows the video itself.
  const video = document.createElement('video')
  video.muted = true
  video.loop = true
  video.playsInline = true
  // Nothing downloads until it plays
  video.preload = 'none'
  video.src = media.video
  // For someone who follows a link straight to a case study
  video.poster = media.poster

  // The browser calls this once for each new frame, and not at all while paused
  let hasNewFrame = false
  function noteNewFrame() {
    hasNewFrame = true
    onNewFrame()
    video.requestVideoFrameCallback(noteNewFrame)
  }
  video.requestVideoFrameCallback(noteNewFrame)

  return {
    texture,
    video,

    isReady: () => ready,

    async loadStill() {
      const image = new Image()
      image.src = media.poster
      await image.decode()
      // It may finish after the page has moved on
      if (!stopped) upload(image)
    },

    /** Sends the video's frame to the graphics card, but only if it is a new one */
    uploadNewFrame() {
      if (!hasNewFrame) return
      hasNewFrame = false
      upload(video)
    },

    setPlaying(play: boolean) {
      if (play && video.paused) {
        // Browsers may refuse, to save battery for example. The still stays.
        video.play().catch(() => {})
      } else if (!play && !video.paused) {
        video.pause()
      }
    },

    stop() {
      stopped = true
      video.pause()
      // Taking the address away also stops the download
      video.removeAttribute('src')
      video.load()
      gl.deleteTexture(texture)
    },
  }
}
