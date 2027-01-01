/**
 * Renderers that shade on the CPU, where one frame takes tens of
 * milliseconds: Chrome's SwiftShader, Mesa's llvmpipe and softpipe, and
 * Windows' Basic Render Driver (WARP).
 */
const SOFTWARE = /SwiftShader|llvmpipe|softpipe|Basic Render|Software/i

/** Whether the context shades on the CPU, going by its renderer's name. */
export function isSoftware(gl: WebGL2RenderingContext): boolean {
  // Chrome and Safari mask RENDERER and name the renderer only through the
  // debug extension; Firefox names it in RENDERER and warns when the
  // extension is asked for.
  let name = String(gl.getParameter(gl.RENDERER))
  if (name === 'WebKit WebGL') {
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    if (debug) name = String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  }
  return SOFTWARE.test(name)
}
