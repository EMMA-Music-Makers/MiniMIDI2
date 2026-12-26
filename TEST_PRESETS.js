/**
 * Test Script: Verify 128 GM Presets
 * 
 * This script validates that the soundfont service correctly returns
 * all 128 General MIDI presets when no SF2 file is loaded or when
 * the SF2 file has fewer presets.
 */

// Paste this in browser console while on http://localhost:5173

(async () => {
  console.log('🧪 Testing SoundFont Service - GM Presets...\n');

  // Import the service
  try {
    // Get all generic presets
    const response = await fetch('/src/services/soundfont.ts');
    console.log('Testing presets extraction...');

    // Test 1: Verify getGenericPresets returns 128 items
    console.log('\n✅ Test 1: Generic Presets Count');
    // We'll check by looking at the methods available

    // For now, let's check by using the app's state
    if (window.__SOUNDFONT_TEST) {
      const presets = window.__SOUNDFONT_TEST.getGenericPresets?.();
      if (presets) {
        console.log(`   Found ${presets.length} presets`);
        
        // List first 10
        console.log('   First 10 presets:');
        presets.slice(0, 10).forEach((p, i) => {
          console.log(`   [${i}] Bank ${p.bank}, Preset ${p.preset}: ${p.name}`);
        });
        
        // List last 10
        console.log('   Last 10 presets:');
        presets.slice(-10).forEach((p, i) => {
          console.log(`   [${presets.length - 10 + i}] Bank ${p.bank}, Preset ${p.preset}: ${p.name}`);
        });

        if (presets.length === 128) {
          console.log('\n✅ PASS: All 128 GM presets are available');
        } else {
          console.log(`\n❌ FAIL: Expected 128 presets, got ${presets.length}`);
        }
      } else {
        console.log('⚠️ Could not access presets directly');
        console.log('Try uploading an SF2 file and checking the console logs');
      }
    } else {
      console.log('⚠️ Test mode not activated');
      console.log('\nTo verify presets:');
      console.log('1. Open DevTools (F12)');
      console.log('2. Go to Network tab');
      console.log('3. Click "🎚️ SoundFont:" → "Upload SF2"');
      console.log('4. Upload any .sf2 file');
      console.log('5. Check Console tab for preset extraction logs');
      console.log('6. Look for message: "Total presets available: 128"');
    }
  } catch (error) {
    console.error('❌ Test error:', error);
  }

  console.log('\n📋 Manual Test Steps:');
  console.log('1. Click the SoundFont dropdown in header');
  console.log('2. Click "Upload SF2"');
  console.log('3. Upload any .sf2 file (or use a test file)');
  console.log('4. Check console for preset count');
  console.log('5. Click "🎹 Preset" button');
  console.log('6. Count items in dropdown (should be ~128)');
  console.log('7. Scroll through presets to verify all are there');
})();
