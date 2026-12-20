'use strict';
const router = require('express').Router();

// Delete a line (and its file) to remove a module the new site doesn't need.
router.use(require('./candidates'));
router.use(require('./blogs'));
router.use(require('./testimonials'));
router.use(require('./contact'));
router.use(require('./files'));

module.exports = router;
