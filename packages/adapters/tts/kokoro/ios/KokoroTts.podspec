require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'KokoroTts'
  s.version        = package['version']
  s.summary        = 'Kokoro on-device speech played through the native PCM host'
  s.license        = 'MIT'
  s.author         = 'Contributors'
  s.homepage       = 'https://huggingface.co/hexgrad/Kokoro-82M'
  s.platforms      = { :ios => '26.0' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.dependency 'NativeAudio'
  s.dependency 'onnxruntime-objc', '1.30.0'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.swift'
end
