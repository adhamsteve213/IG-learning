import cloudinary

try:
    cloudinary.config(cloudinary_url='cloudinary://988789669864448:JRxKpSW2DHWtsojf65ecNMjY1bQ@duwbecqja')
    c = cloudinary.config()
    print('SET cloud_name=', c.cloud_name, 'api_key=', c.api_key, 'api_secret=', bool(c.api_secret))
except Exception as e:
    print('ERROR:', repr(e))
