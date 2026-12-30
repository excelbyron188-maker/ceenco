# Owner's manual
Go to yoursite.com/admin and log in with the admin email and password configured in your hosting environment.

## First week
1. **WhatsApp numbers:** add the main number. Send yourself a test enquiry from a second phone.
2. **Contact and social links:** phone, email, address, hours, map.
3. **Home page:** headline, hero photo, About. Leave rating and statistics empty unless real.
4. **Items:** add products, services, projects, team and FAQ.

## Everyday tasks
- **Change a price:** Products, services... > tap the item > Price > Save. Empty shows Request price.
- **Hide something:** tap Unpublish. It is not deleted.
- **Add a review:** ask the customer's permission, then Add item > Customer review.
- **Change a message:** Message templates. Keep the words in {brackets} unchanged.
- **Change the admin password:** update `ADMIN_PASSWORD` in the environment variables on your host, then redeploy. Existing admin sessions will be invalidated.

## Monthly
Run `npm run backup` and keep the file somewhere safe, away from the project folder.

## Forgotten admin password
Change `ADMIN_PASSWORD` in your local `.env.local` or hosting environment, then restart or redeploy the app.
