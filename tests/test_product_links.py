import unittest
from scripts.articles.build import inline, cta

class ProductLinks(unittest.TestCase):
    def test_legacy_chat_links(self):
        for label in ('HRチャットの案内を見る', 'HRチャットのサービス案内'):
            for suffix in ('', '/'):
                old = f'[{label}](https://hrpartner.robottte.com{suffix})'
                self.assertIn('href="https://hrchat.robottte.com/"', inline(old))
                self.assertEqual(cta(old), (label, 'https://hrchat.robottte.com/'))

    def test_preserve_other_destinations(self):
        for label, url in [('HRパートナーを見る', 'https://hrpartner.robottte.com/'),
                           ('HRチャットの資料', 'https://hrpartner.robottte.com/download/')]:
            self.assertEqual(cta(f'[{label}]({url})'), (label, url))
