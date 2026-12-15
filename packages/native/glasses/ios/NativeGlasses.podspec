require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

unless defined?(spm_dependency)
  app_root = Pod::Config.instance.installation_root.to_s
  react_native = Pod::Executable.execute_command('node', ['-p', "require.resolve('react-native/package.json', { paths: ['#{app_root}'] })"]).strip
  require File.join(File.dirname(react_native), 'scripts/react_native_pods')
end

Pod::Spec.new do |s|
  s.name           = 'NativeGlasses'
  s.version        = package['version']
  s.summary        = 'Meta Wearables DAT 1.1 as an Expo module'
  s.license        = 'MIT'
  s.author         = 'repo'
  s.homepage       = 'https://github.com/facebook/meta-wearables-dat-ios'
  s.platforms      = { :ios => '26.0' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  spm_dependency(s,
    url: 'https://github.com/facebook/meta-wearables-dat-ios',
    requirement: { kind: 'upToNextMinorVersion', minimumVersion: '1.1.1' },
    products: ['MWDATCore', 'MWDATCamera', 'MWDATInputs', 'MWDATSpeech', 'MWDATMockDevice']
  )

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = '**/*.swift'
  s.resource_bundles = { 'NativeGlassesModels' => ['Resources/*.usdz'] }
end
