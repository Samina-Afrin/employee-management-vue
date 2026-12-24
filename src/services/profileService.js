import http from './http'

export async function fetchMyProfile() {
  const { data } = await http.get('/api/my-profile')

  return data?.data
}

export async function updateMyProfile(profile) {
  const { data } = await http.put('/api/my-profile', profile)

  return data?.data
}
