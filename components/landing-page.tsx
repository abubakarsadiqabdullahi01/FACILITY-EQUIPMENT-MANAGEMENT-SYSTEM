'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  Wrench,
  BarChart3,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle,
  Zap,
  Users,
  ArrowRight,
  Star,
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { containerVariants, fadeInUp, slideInFromLeft, slideInFromRight } from '@/lib/animations'

const LandingPage = () => {
  const features = [
    {
      icon: Wrench,
      title: 'Equipment Management',
      description: 'Track and manage all facility equipment with detailed asset information and lifecycle management.',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-100',
    },
    {
      icon: Clock,
      title: 'Preventive Maintenance',
      description: 'Schedule and track maintenance tasks to prevent equipment failures and extend asset lifespan.',
      color: 'from-yellow-500 to-amber-500',
      bgColor: 'bg-yellow-100',
    },
    {
      icon: AlertCircle,
      title: 'Repair Management',
      description: 'Efficiently handle equipment repairs with work orders, tracking, and real-time status updates.',
      color: 'from-red-500 to-pink-500',
      bgColor: 'bg-red-100',
    },
    {
      icon: CheckCircle,
      title: 'Calibration Tracking',
      description: 'Ensure equipment accuracy with automated calibration schedules and compliance documentation.',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-100',
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reports',
      description: 'Gain insights with comprehensive dashboards and detailed reporting on equipment performance.',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-100',
    },
    {
      icon: Shield,
      title: 'Compliance & Security',
      description: 'Meet regulatory requirements with secure access control and complete audit trails.',
      color: 'from-orange-500 to-red-500',
      bgColor: 'bg-orange-100',
    },
  ]

  const benefits = [
    { icon: Zap, text: 'Reduce downtime by 40%' },
    { icon: Users, text: 'Streamline team collaboration' },
    { icon: Star, text: 'Improve equipment reliability' },
  ]

  return (
    <div className="w-full">
      {/* Navigation */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-gray-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <motion.div className="flex items-center gap-2" whileHover={{ scale: 1.05 }}>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center text-white font-bold">
              F
            </div>
            <span className="text-xl font-bold text-gray-900">FEMS</span>
          </motion.div>

          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Benefits', 'Pricing'].map((item, idx) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                {item}
              </motion.a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/sign-in">
                <Button variant="outline" size="sm">
                  Sign In
                </Button>
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/sign-up">
                <Button size="sm" className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-lg">
                  Get Started
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-blue-50 to-cyan-50 pt-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
            <motion.div variants={fadeInUp} className="space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold"
              >
                Introducing FEMS
              </motion.div>

              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                  Manage Your{' '}
                </motion.span>
                <motion.span
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  Facility Equipment
                </motion.span>
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                  {' '}
                  Effortlessly
                </motion.span>
              </h1>

              <motion.p
                variants={fadeInUp}
                className="text-xl text-gray-600 leading-relaxed max-w-lg"
              >
                The complete solution for equipment lifecycle management, maintenance scheduling, and compliance tracking. Keep your facility running smoothly with FEMS.
              </motion.p>
            </motion.div>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/sign-up">
                  <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-xl text-white">
                    Start Free Trial
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-2">
                  Watch Demo
                </Button>
              </motion.div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div variants={fadeInUp} className="flex gap-8 pt-8">
              {[
                { number: '99.9%', label: 'Uptime' },
                { number: '24/7', label: 'Support' },
                { number: '500+', label: 'Users' },
              ].map((stat, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + idx * 0.1 }}
                >
                  <p className="text-2xl font-bold text-gray-900">{stat.number}</p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Image */}
          <motion.div
            variants={slideInFromRight}
            initial="hidden"
            animate="visible"
            className="relative h-96 lg:h-full min-h-96"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-2xl blur-3xl" />
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="relative h-full"
            >
              <Image
                src="/fems-hero.png"
                alt="FEMS Dashboard"
                fill
                className="object-cover rounded-2xl shadow-2xl"
                priority
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Complete Control
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to manage equipment, maintenance, and compliance in one integrated platform.
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, idx) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={idx}
                  custom={idx}
                  variants={fadeInUp}
                  whileHover={{ y: -8 }}
                  className="group relative p-8 rounded-2xl border border-gray-200 hover:border-blue-300 bg-gradient-to-br from-white to-gray-50 hover:shadow-xl transition-all duration-300"
                >
                  {/* Gradient overlay on hover */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`}
                  />

                  <motion.div
                    className={`${feature.bgColor} w-14 h-14 rounded-xl flex items-center justify-center mb-6 relative z-10`}
                    whileHover={{ rotate: 12, scale: 1.1 }}
                  >
                    <Icon className="w-7 h-7 text-gray-700" />
                  </motion.div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed relative z-10">{feature.description}</p>

                  <motion.div
                    className="absolute bottom-0 left-0 h-1 bg-gradient-to-r opacity-0 group-hover:opacity-100 rounded-full transition-all duration-300"
                    style={{
                      backgroundImage: `linear-gradient(to right, var(--color-gradient))`,
                    }}
                    initial={{ width: 0 }}
                    whileHover={{ width: '100%' }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-gradient-to-br from-blue-50 via-cyan-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Image */}
            <motion.div
              variants={slideInFromLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="relative h-96 lg:h-full min-h-96"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-400/20 to-cyan-400/20 rounded-2xl blur-3xl" />
              <motion.div
                animate={{ y: [0, 20, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="relative h-full"
              >
                <Image
                  src="/fems-maintenance.png"
                  alt="Maintenance Management"
                  fill
                  className="object-cover rounded-2xl shadow-2xl"
                />
              </motion.div>
            </motion.div>

            {/* Right Content */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div>
                <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-gray-900 mb-4">
                  Why Choose FEMS?
                </motion.h2>
                <motion.p variants={fadeInUp} className="text-xl text-gray-600">
                  Designed specifically for healthcare facilities to optimize equipment management and ensure compliance.
                </motion.p>
              </div>

              <div className="space-y-6">
                {benefits.map((benefit, idx) => {
                  const Icon = benefit.icon
                  return (
                    <motion.div
                      key={idx}
                      custom={idx}
                      variants={fadeInUp}
                      whileHover={{ x: 8 }}
                      className="flex gap-4 items-center p-4 rounded-xl hover:bg-white/50 transition-colors cursor-default"
                    >
                      <motion.div
                        className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </motion.div>
                      <div>
                        <p className="font-semibold text-gray-900">{benefit.text}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              <motion.div variants={fadeInUp} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/sign-up">
                  <Button size="lg" className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-xl text-white">
                    Learn More
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl" />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10"
        >
          <motion.h2 variants={fadeInUp} className="text-4xl lg:text-5xl font-bold mb-6">
            Ready to Transform Your Equipment Management?
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join hundreds of healthcare facilities using FEMS to streamline operations and improve equipment reliability.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/sign-up">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 font-semibold shadow-xl">
                  Start Free Trial Today
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/20 font-semibold"
              >
                Schedule Demo
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-4 gap-8 mb-8"
          >
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Security'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers'] },
              { title: 'Resources', links: ['Documentation', 'Support', 'Contact'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Compliance'] },
            ].map((col, idx) => (
              <motion.div key={idx} variants={fadeInUp}>
                <h4 className="font-semibold text-white mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <motion.a
                        href="#"
                        className="hover:text-white transition-colors"
                        whileHover={{ x: 4 }}
                      >
                        {link}
                      </motion.a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="border-t border-gray-700 pt-8 flex justify-between items-center"
          >
            <p>&copy; 2026 FEMS. All rights reserved.</p>
            <div className="flex gap-4">
              {['Twitter', 'LinkedIn', 'GitHub'].map((social) => (
                <motion.a
                  key={social}
                  href="#"
                  className="hover:text-white transition-colors"
                  whileHover={{ scale: 1.2 }}
                >
                  {social}
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
