// Keep the full scene. Large camera photos become a smaller JPEG for delivery.
export async function prepareAcknowledgementPhoto(file: File): Promise<File> {
 if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20*1024*1024) throw new Error('Choose a JPG, PNG or WebP photo up to 20 MB.');
 const bitmap = await createImageBitmap(file);
 try {
  if(file.size<=3*1024*1024 && Math.max(bitmap.width,bitmap.height)<=2400)return file;
  const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
  const context=canvas.getContext('2d');if(!context)throw new Error('This browser could not prepare the photo.');
  context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  for(const quality of [.9,.8,.7,.6]) {
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
   if(blob && blob.size<=3*1024*1024)return new File([blob],'acknowledgement.jpg',{type:'image/jpeg'});
  }
  throw new Error('The photo is still too large. Please choose a smaller image.');
 } finally { bitmap.close(); }
}
