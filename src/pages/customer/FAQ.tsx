import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

const FAQS = [
  {
    question: "How many bricks are in one pallet?",
    answer: "Each pallet contains exactly 673 pieces of high-quality bricks."
  },
  {
    question: "Is delivery really free?",
    answer: "Yes, we provide free delivery for all orders within Brunei Darussalam. There are no hidden delivery charges."
  },
  {
    question: "What are the payment methods available?",
    answer: "We accept Bank Transfers (BIBD/Baiduri) and Cash on Delivery (COD). For bank transfers, you can upload your receipt directly through the app for faster verification."
  },
  {
    question: "How long does delivery take?",
    answer: "Typically, delivery takes 2-5 working days after order confirmation, depending on your location and our current delivery schedule."
  },
  {
    question: "Can I track my order?",
    answer: "Yes! Once you place an order, you can track its status in real-time through the 'My Orders' section of the app."
  },
  {
    question: "Do you sell bricks individually?",
    answer: "Currently, we only sell bricks by the pallet to ensure efficient handling and delivery. Our minimum order is one pallet (673 pcs)."
  },
  {
    question: "What should I do if my delivery is delayed?",
    answer: "While we strive for timely deliveries, delays can occasionally occur due to weather or logistics. You can check the status in the app or contact our support team via WhatsApp for immediate assistance."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-gray-50/50 min-h-screen py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="w-20 h-20 bg-orange-600 text-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-orange-200 rotate-3">
              <HelpCircle className="w-10 h-10" />
            </div>
            <h1 className="text-5xl font-black text-gray-900 mb-6 tracking-tight">Got <span className="text-orange-600">Questions?</span></h1>
            <p className="text-gray-400 font-medium max-w-xl mx-auto text-lg">
              Everything you need to know about our premium bricks, delivery process, and payment options.
            </p>
          </motion.div>
        </div>

        <div className="space-y-6">
          {FAQS.map((faq, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                "bg-white rounded-[2rem] shadow-xl shadow-gray-100/50 border transition-all duration-500 overflow-hidden",
                openIndex === index ? "border-orange-200 ring-4 ring-orange-50" : "border-gray-50"
              )}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-10 py-8 text-left flex justify-between items-center group"
              >
                <span className={cn(
                  "text-lg font-black tracking-tight transition-colors duration-300",
                  openIndex === index ? "text-orange-600" : "text-gray-900 group-hover:text-orange-600"
                )}>
                  {faq.question}
                </span>
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500",
                  openIndex === index ? "bg-orange-600 text-white rotate-180" : "bg-gray-50 text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-600"
                )}>
                  <ChevronDown className="w-5 h-5" />
                </div>
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                  >
                    <div className="px-10 pb-10 text-gray-500 font-medium leading-relaxed text-lg border-t border-gray-50 pt-6">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mt-24 p-12 bg-gray-900 rounded-[3rem] text-center text-white relative overflow-hidden shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
          
          <h2 className="text-3xl font-black mb-4 relative">Still have questions?</h2>
          <p className="text-gray-400 mb-10 font-medium relative">Our support team is ready to help you with any other inquiries.</p>
          <a 
            href="https://wa.me/6738712375" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center bg-orange-600 px-12 py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl shadow-orange-900/20 active:scale-[0.98] relative"
          >
            Contact Support
          </a>
        </motion.div>
      </div>
    </div>
  );
}
