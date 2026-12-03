# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1
- Tool(s): None
- What I asked for:
- What I kept, changed or rejected, and why:
- One thing the AI got wrong and how I fixed it:

## Week 2
- Tool(s): ChatGPT
- What I asked for: Help understanding React props and state, defining vendor data in vendors.js, rendering menu items using .map(), implementing vendor selection, and updating the cart counter.
- What I kept, changed or rejected, and why: I applied the suggestions to create reusable components, dynamically display menu items, switch between vendors, and update the cart badge. I also modified the CSS class names to match the provided stylesheet and maintain the intended interface design.
- One thing the AI got wrong and how I fixed it: Some of the initial component updates used incorrect or missing CSS class names, causing the header and buttons to lose their original styling. I fixed this by aligning the class names with the starter stylesheet and rebuilding the project to verify that everything worked correctly.

## Week 3
- Tool(s): Claude (Sonnet 5.5)
- What I asked for: Complete code for the Week 1-3 lab sheets (components, cart with quantities, checkout form with validation, fetching menus from /api/vendors.json) because i need to organise and recheck all the code. Later I asked it to fix my vendors.json and update the files to use it.
- What I kept, changed or rejected, and why:
  - Kept: the component structure (Header, VendorCard, MenuItemCard, MenuList, CartItem, CartPage, CheckoutForm, Status) and the cart logic in App.jsx, because it follows the lab sheet, with the total and cart count derived using reduce instead of stored in state.
  - Changed: I replaced the placeholder vendors it generated with my own shop (Hannah's Cafe) and three shops from classmates (2410829 and 2417740), and credited them in README.md.
  - Accepted from AI: it fixed my vendors.json, which was not valid JSON because the vendors were loose objects instead of one array. It also changed the id "Hannah's-Cafe" to "hannahs-cafe" and added available: true to my items.
- One thing the AI got wrong and how I fixed it:
  - Its first version used placeholder vendors and a made-up matric number (2400000) in the ids, which were not mine. I replaced them with my real data and ids starting with my own matric number (2416644).

## Week 4
- Tool(s): Claude
- What I asked for: Code for Lab 4 Part B built on my Week 3 project: the custom hooks (useLocalStorage, useVendors, useCart), the cart context (CartProvider), the router pages with a Layout and Outlet, and the Week 4 step of my personal feature (digit 4, spice level). After I ran it I also asked for a fix for a "Failed to resolve import" error, then asked it to change the spice feature: remove the Max spice slider, let the customer pick a spice level for each food item when adding it to the cart, give drinks a Hot / Iced choice instead, and tidy and align the menu cards.
- What I kept, changed or rejected, and why:
  - Kept: the hooks and context structure (useLocalStorage with try/catch, useVendors returning { vendors, loading, error, reload }, CartProvider owning the cart and orders in localStorage, useCart throwing outside the provider), because it follows the lab sheet. Header, MenuList and CartPage now call useCart() directly instead of receiving cart props. The total and cart count are still derived with reduce, not stored in state.
  - Kept: the pages (HomePage, VendorPage with useParams and a "Vendor not found" message, CartPage, OrdersPage, NotFoundPage), the Layout with Outlet, NavLink with end on "/", and navigate('/orders') after a valid checkout.
  - Changed: I rejected the "Max spice" slider that the AI first built for my personal feature. I wanted customers to choose a spice level for each dish, so the AI replaced it with a spice picker on every food item (None, Mild, Medium, Hot) and a Hot / Iced picker on drinks. Desserts and bakery items have no picker. The same item with a different choice becomes a separate cart line, and the choice shows in the cart and on the Orders page.
  - Changed: I replaced the placeholder data with my own vendors.json.
- One thing the AI got wrong and how I fixed it:
  - The AI set the spiceLevel values in vendors.json by guessing from the dish names, not from my real menu.
  - Its first Orders page layout was uneven: the price sat in the middle of each row instead of on the right. The AI found this when it checked the layout and fixed it by wrapping the item text and the price in separate spans.
  - The AI could not run npm install or open a browser, so it only checked that the code parsed and rendered. When I ran it, I got "Failed to resolve import ./pages/OrdersPage.jsx" because I had not created that file.


## Week 5
- Tools Used: ChatGPT

- What I Asked AI
 - How to implement Firebase Authentication using AuthProvider and AuthContext.
 - How to complete the login and registration pages.
 - How to implement ProtectedRoute to restrict access to authenticated users.
 - How to update the Header component to display the logged-in user's name and provide a logout function.
 - How to configure React Router to protect the cart and orders pages.

- What I Kept or Changed
 - Used the suggested Firebase authentication functions, including signInWithEmailAndPassword and signOut. 
 - Implemented login and registration forms with loading and error handling.
 - Added ProtectedRoute to prevent unauthenticated users from accessing the cart and orders pages.
 - Updated the Header to display the user's name or email and provide a logout button.
 - Reviewed and adapted the generated code to match the existing CampusEats project structure and imports.

- One Thing AI Got Wrong
 - Some suggested code needed adjustment to match the existing project structure and React Router imports. I checked the existing files and adapted the code before using it.


## Week 6 – Cloud Firestore: CRUD and Real-Time Data

- Tool Used: ChatGPT

- What I Asked
 - Helped implement Firebase Firestore connection and services.
 - Assisted with retrieving vendor and menu data using `onSnapshot`.
 - Helped implement order creation and real-time order tracking.
 - Assisted with updating pickup times and cancelling orders.
 - Helped implement the spice-level badge and filter using Firestore queries.
 - Helped troubleshoot missing menu documents and Firestore seeding issues.

- What I Kept or Changed
 - Used the suggested Firestore subscription approach with `onSnapshot`.
 - Used Firestore `writeBatch()` to seed vendor and menu data.
 - Implemented Firestore queries using `where()` for the spice-level filter.
 - Reviewed and adapted the suggested code to fit the existing CampusEats project structure.
 - Preserved the existing menu customisation and cart functionality.

- One Thing the AI Got Wrong
 - The AI initially focused on the spice-level filtering code when some menu documents were missing from Firestore. The actual issue required checking the JSON file location and the seeding process. This reminded me to verify Firestore documents and data sources instead of assuming that every problem comes from the React component.

 ## Week 7 – Roles, Security Rules and Vendor Dashboard

- AI Tools Used: ChatGPT

- Purpose of AI Assistance:
  - Understanding Firebase Authentication roles and Firestore Security Rules.
  - Developing the vendor application and administrator approval workflow.
  - Implementing the vendor dashboard, menu management and order status updates.
  - Understanding how to protect user, vendor, menu and order documents.
  - Troubleshooting implementation issues and preparing the Week 7 reflection.

- Prompts / Tasks:
  - Asked for assistance implementing role-based routing using RoleRoute.
  - Requested help developing the vendor application and admin approval process.
  - Asked for guidance on implementing vendor order management and menu management.
  - Requested explanations and examples for Firestore Security Rules.
  - Asked for help testing access permissions and protecting the spice-level feature.

- What I Kept or Modified:

  - I used AI-generated suggestions as a reference when implementing the features. I reviewed and adapted the code to match my existing CampusEats project structure, Firebase configuration and components. I also checked the Firestore Security Rules against the requirements in the lab sheet and tested the permissions using Rules Playground.

- One Thing AI Got Wrong or Needed Correction:

  - Some AI-generated suggestions could not be applied directly without considering the existing project structure and previously implemented features. I had to review the code and ensure that existing functionality, such as cart management, order tracking and spice-level filtering, was preserved. This reminded me that AI-generated code must be checked and tested before being integrated into a project.



## Week 8 – Performance, Testing and Firebase Hosting

- AI Tools Used: ChatGPT

- What I Asked AI
  - Asked for guidance on optimising React components using React.memo, useCallback and useMemo.
  - Requested help implementing lazy loading using React.lazy and Suspense for DashboardPage, AdminPage and SeedPage.
  - Asked for assistance configuring Vitest and React Testing Library.
  - Requested help creating tests for checkout validation, MenuItemCard and ProtectedRoute.
  - Asked for guidance on configuring Firebase Hosting and deploying CampusEats using the existing Firebase project.
  - Requested help improving my personal spice-level badge and filter by moving the filtering logic into a pure function and writing unit tests.
  - Asked for assistance updating the README, AI usage log and weekly reflection.

- What I Kept, Changed or Rejected
  - Used React.memo for MenuItemCard to reduce unnecessary component re-rendering.
  - Used useCallback and useMemo in CartProvider to maintain stable functions and memoise the context value.
  - Implemented lazy loading for DashboardPage, AdminPage and SeedPage using React.lazy and Suspense.
  - Configured Vitest with the jsdom environment and React Testing Library.
  - Added tests for checkout validation, MenuItemCard and ProtectedRoute.
  - Configured Firebase Hosting to use the dist directory and a single-page application rewrite.
  - Deployed CampusEats to Firebase Hosting using npm run deploy.
  - Used my existing Firebase project instead of creating a new project.
  - Reviewed and adapted the suggested spice-filter implementation to match my existing Firestore services and project structure.

- One Thing AI Got Wrong and How I Fixed It
  - The initial spice-filter implementation used a Firestore query with where('spiceLevel', '<=', maxSpiceLevel). However, menu documents without a spiceLevel field would not be returned by this query. I identified that this could prevent some menu items from appearing even when they should be treated as not spicy. The approach was revised to retrieve all menu items and apply the filtering through a pure JavaScript function. This also made the filtering logic easier to test independently using Vitest.
