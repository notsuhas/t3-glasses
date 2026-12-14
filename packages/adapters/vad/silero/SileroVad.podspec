require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'SileroVad'
  s.version        = package['version']
  s.summary        = 'Silero voice activity detection on the native PCM plugin host'
  s.license        = 'MIT'
  s.author         = 'Contributors'
  s.homepage       = 'https://github.com/snakers4/silero-vad'
  s.platforms      = { :ios => '26.0' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.dependency 'NativeAudio'
  s.dependency 'onnxruntime-objc', '1.30.0'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = 'ios/**/*.swift'
  s.resource_bundles = { 'SileroVad' => ['models/*'] }
end
