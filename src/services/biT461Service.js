import axios from 'axios'
import { config } from '../config'
const url = `${config.apiUrl}/t461`;

const findRecords = async () => {
  const token = JSON.parse(localStorage.getItem("token"))
  const { data } = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return data
}

const actualizarRecords = async () => {
  const token = JSON.parse(localStorage.getItem("token"))
  const { data } = await axios.get(`${url}/actualizar/existencias`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  return data
}

export {
  findRecords,
  actualizarRecords
}