const BASE_URL = import.meta.env.VITE_API_URL

const ERROR_MESSAGES = {
  400: 'Some of the data sent was invalid.',
  401: 'Please log in again.',
  404: "We couldn't find what you were looking for.",
  500: 'The server had a problem. Try again in a moment.',
}

export async function request(path, options = {}){
    let response
    try{
        response = await fetch(BASE_URL + path, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers }})
    } catch {
        throw new Error("Can't reach server! Please try again.")
    }
    if(!response.ok){
        const message = ERROR_MESSAGES[response.status] || `Something went wrong (error ${response.status}).`
        const error = new Error(message)
        error.status = response.status
        throw error
    }
    if (response.status === 204) return null
    return response.json()
}