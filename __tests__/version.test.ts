import fs from 'fs';
import path from 'path';
import { APP_VERSION } from '@constants/app';
import { compareVersions } from '@utils/version';

const root = path.resolve(__dirname, '..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

describe('앱 버전 동기화 (강제 업데이트 판단에 쓰이므로 반드시 일치해야 함)', () => {
  it('package.json 과 같다', () => {
    expect(JSON.parse(read('package.json')).version).toBe(APP_VERSION);
  });

  it('Android versionName 과 같다', () => {
    const m = read('android/app/build.gradle').match(/versionName "([^"]+)"/);
    expect(m?.[1]).toBe(APP_VERSION);
  });

  it('iOS MARKETING_VERSION 과 같다', () => {
    const versions = [
      ...read('ios/MovieAndMe.xcodeproj/project.pbxproj').matchAll(
        /MARKETING_VERSION = ([^;]+);/g,
      ),
    ].map(m => m[1]);
    expect(versions.length).toBeGreaterThan(0);
    versions.forEach(v => expect(v).toBe(APP_VERSION));
  });
});

describe('compareVersions', () => {
  it.each([
    ['1.1.2', '1.1.2', 0],
    ['1.1.1', '1.1.2', -1],
    ['1.10.0', '1.9.3', 1],
    ['2.0', '1.99.99', 1],
    ['1.1', '1.1.0', 0],
  ])('%s vs %s', (a, b, sign) => {
    expect(Math.sign(compareVersions(a, b))).toBe(sign);
  });
});
