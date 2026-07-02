import axios from 'axios'
import FormData from 'form-data'
import fs from 'fs'
import path from 'path'

async function run() {
  // Create a dummy image file for testing
  const dummyImgPath = path.join(process.cwd(), 'dummy.jpg')
  fs.writeFileSync(dummyImgPath, 'dummy content')

  const form = new FormData()
  form.append('name', 'Espresso Blend')
  form.append('description', 'Rich espresso blend')
  form.append('brand', 'Kenangan')
  form.append('type', 'Arabica')
  form.append('strings', '200')
  form.append('price', '35000')
  form.append('stock', '15')
  form.append('id_kategori', '1')
  form.append('id_supplier', '1')
  form.append('image', fs.createReadStream(dummyImgPath))

  try {
    console.log("Sending POST request to backend...");
    const res = await axios.post('http://localhost:3100/api/kopi', form, {
      headers: form.getHeaders()
    })
    console.log("Response:", res.data)
  } catch (err) {
    if (err.response) {
      console.error("Server Error Response:", err.response.status, err.response.data)
    } else {
      console.error("Error:", err.message)
    }
  } finally {
    // Clean up
    if (fs.existsSync(dummyImgPath)) {
      fs.unlinkSync(dummyImgPath)
    }
  }
}

run()
