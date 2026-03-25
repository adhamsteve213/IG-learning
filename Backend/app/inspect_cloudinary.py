import cloudinary, inspect
print('config func:', inspect.getsource(cloudinary.config))
print('config doc:', cloudinary.config.__doc__)
