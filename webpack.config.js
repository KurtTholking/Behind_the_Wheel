const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function(env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);
  
  // Configure devServer to run on port 5000
  if (config.devServer) {
    config.devServer.port = 5000;
    config.devServer.host = '0.0.0.0';
  } else {
    config.devServer = {
      port: 5000,
      host: '0.0.0.0',
    };
  }
  
  return config;
};
