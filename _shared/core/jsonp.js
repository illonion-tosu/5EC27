/**
 * Loads JSONP from an endpoint that accepts a callback query parameter.
 * JSONP uses a script request, so the browser does not apply fetch CORS rules.
 * @param {string} url
 * @param {{callbackParam?: string, timeoutMs?: number}} options
 * @returns {Promise<*>}
 */
export function loadJsonp(url, { callbackParam = "callback", timeoutMs = 15000 } = {}) {
    return new Promise((resolve, reject) => {
        const callbackName = `__jsonp_${Date.now()}_${Math.random().toString(36).slice(2)}`
        const script = document.createElement("script")
        const requestUrl = new URL(url, window.location.href)
        const timer = { id: undefined }
        const cleanup = () => {
            clearTimeout(timer.id)
            delete window[callbackName]
            script.remove()
        }

        window[callbackName] = data => {
            cleanup()
            resolve(data)
        }

        script.onerror = () => {
            cleanup()
            reject(new Error("JSONP request failed to load"))
        }

        timer.id = setTimeout(() => {
            cleanup()
            reject(new Error("JSONP callback was not called"))
        }, timeoutMs)

        requestUrl.searchParams.set(callbackParam, callbackName)
        script.src = requestUrl.href
        document.head.append(script)
    })
}
